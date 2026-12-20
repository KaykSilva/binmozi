import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { randomBytes } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ErroJogo, novoJogo, visaoPublica, visaoAdmin, cartelaPorToken, criarCartelas, removerCartela, encerrar, proxima, mostrada, pedirBingo } from './jogo.mjs';

const raizPadrao = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

// IPs desta máquina na rede local, os mais prováveis de serem do Wi-Fi primeiro
// (192.168.x, depois 10.x, depois 172.16–31.x; pontes do Docker por último).
export function enderecosRede() {
  const peso = ip => ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : ip.startsWith('172.17.') ? 4 : /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ? 2 : 3;
  return Object.values(os.networkInterfaces()).flat()
    .filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address).sort((a, b) => peso(a) - peso(b));
}

export function criarServidor({ raiz = raizPadrao, diretorioDados = path.join(raiz, 'data') } = {}) {
  raiz = fs.realpathSync(raiz);
  fs.mkdirSync(diretorioDados, { recursive: true });
  const arquivoChave = path.join(diretorioDados, 'admin.key');
  const arquivoJogo = path.join(diretorioDados, 'jogo.json');
  let chave;
  try { chave = fs.readFileSync(arquivoChave, 'utf8').trim(); }
  catch (erro) {
    if (erro.code !== 'ENOENT') throw erro;
    try { fs.writeFileSync(arquivoChave, randomBytes(16).toString('hex'), { flag: 'wx', mode: 0o600 }); }
    catch (e) { if (e.code !== 'EEXIST') throw e; }
    chave = fs.readFileSync(arquivoChave, 'utf8').trim();
  }
  let jogo;
  try { jogo = JSON.parse(fs.readFileSync(arquivoJogo, 'utf8')); }
  catch (erro) { if (erro.code !== 'ENOENT') throw erro; jogo = novoJogo(); salvar(jogo); }
  function salvar(estado) {
    const temporario = path.join(diretorioDados, `.jogo-${randomBytes(8).toString('hex')}.tmp`);
    try { fs.writeFileSync(temporario, JSON.stringify(estado), { mode: 0o600 }); fs.renameSync(temporario, arquivoJogo); }
    finally { try { fs.unlinkSync(temporario); } catch (erro) { if (erro.code !== 'ENOENT') throw erro; } }
  }
  const clientes = new Set();
  const conexoes = new Map();
  const ultimosPedidos = new Map((jogo.pedidos ?? []).map(p => [p.cartelaId, Date.parse(p.em)]));
  function online() {
    const ids = new Set(jogo.cartelas.map(c => c.id));
    return new Set([...conexoes].filter(([id, total]) => total > 0 && ids.has(id)).map(([id]) => id));
  }
  function presenca(antes) {
    const atual = online();
    if (antes.size !== atual.size || [...antes].some(id => !atual.has(id))) evento('presenca', { online: [...atual], total: atual.size });
  }
  const publico = () => visaoPublica(jogo, online());
  function evento(nome, dados) {
    const mensagem = `event: ${nome}\ndata: ${JSON.stringify(dados)}\n\n`;
    for (const cliente of clientes) cliente.write(mensagem);
  }
  const ping = setInterval(() => { for (const cliente of clientes) cliente.write(': ping\n\n'); }, 20000);
  ping.unref();
  function json(res, status, dados) { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(dados)); }
  async function corpo(req) {
    let texto = '';
    for await (const parte of req) { texto += parte; if (Buffer.byteLength(texto) > 65536) throw new ErroJogo(400, 'Corpo da requisição muito grande.'); }
    try { const valor = JSON.parse(texto); if (!valor || typeof valor !== 'object' || Array.isArray(valor)) throw new Error(); return valor; }
    catch { throw new ErroJogo(400, 'JSON inválido.'); }
  }
  function alterar(fn) {
    const copia = structuredClone(jogo);
    const resultado = fn(copia);
    salvar(copia);
    jogo = copia;
    return resultado;
  }
  async function tratar(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const rota = url.pathname;
    if (rota.startsWith('/api/')) {
      const admin = rota.startsWith('/api/admin/') || rota.startsWith('/api/sorteio/');
      if (admin && req.headers['x-admin-key'] !== chave && url.searchParams.get('key') !== chave) throw new ErroJogo(401, 'Chave de administrador inválida.');
      if (req.method === 'GET' && rota === '/api/eventos') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
        const antes = online();
        const cartela = jogo.cartelas.find(c => c.token === url.searchParams.get('t'));
        if (cartela) conexoes.set(cartela.id, (conexoes.get(cartela.id) ?? 0) + 1);
        res.write(`event: estado\ndata: ${JSON.stringify(publico())}\n\n`);
        clientes.add(res); presenca(antes);
        req.on('close', () => {
          clientes.delete(res);
          if (cartela) {
            const anterior = online();
            const total = conexoes.get(cartela.id) - 1;
            if (total) conexoes.set(cartela.id, total); else conexoes.delete(cartela.id);
            presenca(anterior);
          }
        }); return;
      }
      if (req.method === 'GET' && rota === '/api/jogo') return json(res, 200, publico());
      if (req.method === 'GET' && rota === '/api/admin/estado') return json(res, 200, visaoAdmin(jogo, online()));
      if (req.method === 'GET' && rota === '/api/admin/rede') return json(res, 200, { enderecos: enderecosRede(), porta: req.socket.localPort });
      const jogador = rota.match(/^\/api\/cartela\/([^/]+)$/);
      if (req.method === 'GET' && jogador) {
        const cartela = cartelaPorToken(jogo, jogador[1]);
        if (!cartela) throw new ErroJogo(404, 'Cartela não encontrada.');
        return json(res, 200, cartela);
      }
      if (req.method === 'POST' && rota === '/api/admin/cartelas') {
        const { dono, quantidade } = await corpo(req);
        const cartelas = alterar(j => criarCartelas(j, dono, quantidade));
        evento('cartelas', { total: jogo.cartelas.length }); return json(res, 201, { cartelas });
      }
      const exclusao = rota.match(/^\/api\/admin\/cartelas\/([^/]+)$/);
      if (req.method === 'DELETE' && exclusao) {
        const antes = online(); alterar(j => removerCartela(j, exclusao[1])); presenca(antes); evento('cartelas', { total: jogo.cartelas.length }); res.writeHead(204); return res.end();
      }
      if (req.method === 'POST' && rota === '/api/admin/novo-jogo') {
        const { manterCartelas } = await corpo(req);
        if (typeof manterCartelas !== 'boolean') throw new ErroJogo(400, 'Informe se deseja manter as cartelas.');
        const antes = online();
        const novo = novoJogo(manterCartelas ? jogo.cartelas : []); salvar(novo); jogo = novo; ultimosPedidos.clear(); presenca(antes);
        const estado = publico(); evento('novo-jogo', estado); return json(res, 200, estado);
      }
      if (req.method === 'POST' && rota === '/api/admin/encerrar') {
        const jaEncerrado = jogo.status === 'encerrado';
        alterar(encerrar); const estado = publico(); if (!jaEncerrado) evento('encerrado', estado); return json(res, 200, estado);
      }
      if (req.method === 'POST' && rota === '/api/sorteio/proxima') {
        const resultado = jogo.pendente && jogo.status !== 'encerrado' ? proxima(jogo) : alterar(proxima);
        return json(res, 200, resultado);
      }
      if (req.method === 'POST' && rota === '/api/sorteio/mostrada') {
        const { indice } = await corpo(req);
        const resultado = alterar(j => mostrada(j, indice));
        evento('bola', { numero: resultado.numero, indice: resultado.indice, sorteadas: resultado.sorteadas });
        if (jogo.status === 'encerrado') evento('encerrado', publico());
        return json(res, 200, { sorteadas: resultado.sorteadas });
      }
      if (req.method === 'POST' && rota === '/api/bingo') {
        const { token, marcados } = await corpo(req);
        const cartela = jogo.cartelas.find(c => c.token === token);
        const agora = Date.now();
        const resultado = alterar(j => pedirBingo(j, token, marcados, cartela && ultimosPedidos.get(cartela.id), agora));
        ultimosPedidos.set(cartela.id, agora);
        evento('pedido', { pedido: resultado.pedido });
        if (resultado.vencedor) evento('vencedor', { novos: [resultado.vencedor], vencedores: structuredClone(jogo.vencedores) });
        return json(res, 200, resultado.resposta);
      }
      throw new ErroJogo(404, 'Rota não encontrada.');
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new ErroJogo(404, 'Rota não encontrada.');
    if (rota === '/') { res.writeHead(302, { Location: '/host/' }); return res.end(); }
    let caminho;
    try { caminho = decodeURIComponent(req.url.split('?')[0]); } catch { throw new ErroJogo(400, 'Caminho inválido.'); }
    const partes = caminho.split(/[\\/]+/);
    if (partes.some(p => p === '..' || p.startsWith('.') || p === 'data' || p === 'server') || caminho.includes('\0')) throw new ErroJogo(404, 'Arquivo não encontrado.');
    let arquivo = path.resolve(raiz, `.${caminho}`);
    try {
      if (fs.statSync(arquivo).isDirectory()) arquivo = path.join(arquivo, 'index.html');
      arquivo = fs.realpathSync(arquivo);
      const relativo = path.relative(raiz, arquivo);
      if (relativo.startsWith('..') || path.isAbsolute(relativo) || relativo.split(path.sep).some(p => p.startsWith('.') || p === 'data' || p === 'server')) throw new Error();
      const tipo = tipos[path.extname(arquivo).toLowerCase()];
      if (!tipo || !fs.statSync(arquivo).isFile()) throw new Error();
      res.writeHead(200, { 'Content-Type': tipo });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(arquivo).on('error', () => res.destroy()).pipe(res);
    } catch { throw new ErroJogo(404, 'Arquivo não encontrado.'); }
  }
  const servidor = http.createServer((req, res) => {
    tratar(req, res).catch(erro => {
      if (res.headersSent) return res.destroy();
      json(res, erro.status || 500, { erro: erro instanceof ErroJogo ? erro.message : 'Erro interno do servidor.' });
    });
  });
  servidor.on('close', () => { clearInterval(ping); for (const cliente of clientes) cliente.end(); });
  return { servidor, chave };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const indicePorta = process.argv.indexOf('--port');
  const valor = indicePorta >= 0 ? process.argv[indicePorta + 1] : (process.env.PORT ?? '8080');
  if (!/^\d+$/.test(valor ?? '') || Number(valor) > 65535) { console.error('Porta inválida.'); process.exitCode = 1; }
  else {
    const { servidor, chave } = criarServidor();
    servidor.listen(Number(valor), '0.0.0.0', () => {
      const porta = servidor.address().port;
      const [ip = 'localhost', ...outros] = enderecosRede();
      console.log('Bingo pronto');
      console.log(`  Host (abra este):  http://${ip}:${porta}/host/?key=${chave}`);
      console.log(`  Jogadores entram pelo link/QR de cada cartela, em http://${ip}:${porta}/jogar/…`);
      if (outros.length) console.log(`  Outros IPs desta máquina (use só se o de cima não funcionar): ${outros.join(', ')}`);
    });
  }
}
