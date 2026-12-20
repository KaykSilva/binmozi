import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { criarServidor } from '../server.mjs';

test('HTTP, SSE, autorização e persistência após reinício', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bingo-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  let instancia = criarServidor({ diretorioDados: dir });
  const iniciar = async () => { await new Promise(resolve => instancia.servidor.listen(0, '127.0.0.1', resolve)); return `http://127.0.0.1:${instancia.servidor.address().port}`; };
  let base = await iniciar();
  const chave = instancia.chave;
  assert.match(chave, /^[a-f0-9]{32}$/);
  assert.equal(fs.readFileSync(path.join(dir, 'admin.key'), 'utf8'), chave);
  const chamada = (rota, opcoes = {}) => fetch(base + rota, opcoes);
  const raiz = await chamada('/', { redirect: 'manual' });
  assert.equal(raiz.status, 302); assert.equal(raiz.headers.get('location'), '/host/');
  assert.equal((await chamada('/api/admin/estado')).status, 401);
  assert.equal((await chamada('/api/sorteio/proxima', { method: 'POST' })).status, 401);
  assert.equal((await chamada('/server/jogo.mjs')).status, 404);
  assert.equal((await chamada('/data/jogo.json')).status, 404);
  assert.equal((await chamada('/.git/config')).status, 404);
  const abortador = new AbortController();
  const sse = await chamada('/api/eventos', { signal: abortador.signal });
  assert.match(sse.headers.get('content-type'), /^text\/event-stream/);
  const leitor = sse.body.getReader();
  let buffer = '';
  async function lerEvento(nome) {
    while (!buffer.includes(`event: ${nome}\n`)) { const item = await leitor.read(); assert.equal(item.done, false); buffer += new TextDecoder().decode(item.value); }
    const pos = buffer.indexOf(`event: ${nome}\n`); const fim = buffer.indexOf('\n\n', pos);
    const evento = buffer.slice(pos, fim); buffer = buffer.slice(fim + 2);
    return JSON.parse(evento.split('\n').find(l => l.startsWith('data: ')).slice(6));
  }
  const estado = await lerEvento('estado'); assert.equal(estado.status, 'aberto');
  const headers = { 'X-Admin-Key': chave, 'Content-Type': 'application/json' };
  const criada = await chamada('/api/admin/cartelas', { method: 'POST', headers, body: JSON.stringify({ dono: 'Maria', quantidade: 1 }) });
  assert.equal(criada.status, 201); const [cartela] = (await criada.json()).cartelas;
  assert.deepEqual(await lerEvento('cartelas'), { total: 1 });
  assert.equal((await (await chamada(`/api/cartela/${cartela.token}`)).json()).vencedor, false);
  const jogadorAbort = new AbortController();
  const jogadorSse = await chamada(`/api/eventos?t=${cartela.token}`, { signal: jogadorAbort.signal });
  const jogadorLeitor = jogadorSse.body.getReader();
  assert.equal((await lerEvento('presenca')).total, 1);
  assert.equal((await (await chamada('/api/jogo')).json()).jogadoresOnline, 1);
  let admin = await (await chamada('/api/admin/estado', { headers })).json();
  assert.equal(admin.cartelas[0].online, true);
  const segundaAbort = new AbortController();
  const segunda = await chamada(`/api/eventos?t=${cartela.token}`, { signal: segundaAbort.signal });
  const segundaLeitor = segunda.body.getReader();
  segundaAbort.abort(); await segundaLeitor.cancel().catch(() => {});
  assert.equal((await (await chamada('/api/jogo')).json()).jogadoresOnline, 1);
  jogadorAbort.abort(); await jogadorLeitor.cancel().catch(() => {});
  assert.deepEqual(await lerEvento('presenca'), { online: [], total: 0 });
  admin = await (await chamada('/api/admin/estado', { headers })).json();
  assert.equal(admin.cartelas[0].online, false);
  const bingo = (token, marcados) => chamada('/api/bingo', { method: 'POST', headers, body: JSON.stringify({ token, marcados }) });
  assert.equal((await bingo('inexistente', [])).status, 404);
  assert.equal((await bingo(cartela.token, [])).status, 409);
  const p = await (await chamada(`/api/sorteio/proxima?key=${chave}`, { method: 'POST' })).json();
  assert.deepEqual(await (await chamada('/api/sorteio/proxima', { method: 'POST', headers })).json(), p);
  const publica = await (await chamada('/api/jogo')).json();
  assert.equal(publica.status, 'em-andamento'); assert.ok(!('pendente' in publica)); assert.ok(!JSON.stringify(publica).includes(cartela.token));
  assert.equal((await chamada('/api/sorteio/mostrada', { method: 'POST', headers, body: JSON.stringify({ indice: 2 }) })).status, 409);
  assert.equal((await chamada('/api/sorteio/mostrada', { method: 'POST', headers, body: JSON.stringify({ indice: p.indice }) })).status, 200);
  assert.deepEqual(await lerEvento('bola'), { numero: p.numero, indice: 1, sorteadas: [p.numero] });
  const pedido = await bingo(cartela.token, []);
  assert.equal(pedido.status, 200); assert.equal((await pedido.json()).valido, false);
  assert.equal((await lerEvento('pedido')).pedido.cartelaId, cartela.id);
  assert.equal((await bingo(cartela.token, [])).status, 429);
  abortador.abort(); await leitor.cancel().catch(() => {});
  await new Promise(resolve => instancia.servidor.close(resolve));
  instancia = criarServidor({ diretorioDados: dir }); base = await iniciar();
  assert.equal(instancia.chave, chave);
  const restaurado = await (await chamada('/api/admin/estado', { headers })).json();
  assert.deepEqual(restaurado.sorteadas, [p.numero]); assert.equal(restaurado.cartelas[0].token, cartela.token);
  assert.equal(restaurado.pedidos.length, 1); assert.equal(restaurado.jogadoresOnline, 0); assert.equal(restaurado.cartelas[0].online, false);
  const novo = await chamada('/api/admin/novo-jogo', { method: 'POST', headers, body: JSON.stringify({ manterCartelas: true }) });
  assert.equal(novo.status, 200); assert.deepEqual((await (await chamada('/api/admin/estado', { headers })).json()).pedidos, []);
  const fim = await (await chamada('/api/admin/encerrar', { method: 'POST', headers })).json();
  assert.equal(fim.status, 'encerrado'); assert.equal(fim.revelado.ordem.length, 75);
  await new Promise(resolve => instancia.servidor.close(resolve));
});

test('pedido válido emite eventos e não duplica vencedor', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bingo-pedido-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const { novoJogo, criarCartelas } = await import('../jogo.mjs');
  const jogo = novoJogo();
  const [cartela] = criarCartelas(jogo, 'Bia', 1);
  const numeros = cartela.numeros.filter(Boolean);
  jogo.status = 'em-andamento';
  jogo.sorteadas = numeros.slice(0, -1);
  jogo.pendente = { numero: numeros.at(-1), indice: numeros.length };
  fs.writeFileSync(path.join(dir, 'jogo.json'), JSON.stringify(jogo));
  const { servidor, chave } = criarServidor({ diretorioDados: dir });
  await new Promise(resolve => servidor.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${servidor.address().port}`;
  const abortador = new AbortController();
  const sse = await fetch(`${base}/api/eventos`, { signal: abortador.signal });
  const leitor = sse.body.getReader();
  let buffer = '';
  async function evento(nome) {
    while (true) {
      const fim = buffer.indexOf('\n\n');
      if (fim >= 0) {
        const quadro = buffer.slice(0, fim); buffer = buffer.slice(fim + 2);
        if (quadro.startsWith(`event: ${nome}\n`)) return JSON.parse(quadro.split('\n').find(l => l.startsWith('data: ')).slice(6));
      } else {
        const parte = await leitor.read(); assert.equal(parte.done, false); buffer += new TextDecoder().decode(parte.value);
      }
    }
  }
  await evento('estado');
  const headers = { 'X-Admin-Key': chave, 'Content-Type': 'application/json' };
  const mostrada = await fetch(`${base}/api/sorteio/mostrada`, { method: 'POST', headers, body: JSON.stringify({ indice: numeros.length }) });
  assert.deepEqual(await mostrada.json(), { sorteadas: numeros });
  await evento('bola');
  assert.deepEqual((await (await fetch(`${base}/api/jogo`)).json()).vencedores, []);
  const resposta = await fetch(`${base}/api/bingo`, { method: 'POST', headers, body: JSON.stringify({ token: cartela.token, marcados: numeros }) });
  assert.deepEqual(await resposta.json(), { valido: true });
  assert.equal((await evento('pedido')).pedido.valido, true);
  assert.equal((await evento('vencedor')).novos[0].cartelaId, cartela.id);
  assert.equal((await (await fetch(`${base}/api/cartela/${cartela.token}`)).json()).vencedor, true);
  abortador.abort(); await leitor.cancel().catch(() => {});
  await new Promise(resolve => servidor.close(resolve));
});
