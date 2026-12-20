import { randomInt, randomBytes, createHash } from 'node:crypto';

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export class ErroJogo extends Error {
  constructor(status, mensagem) { super(mensagem); this.status = status; }
}
const conflito = mensagem => { throw new ErroJogo(409, mensagem); };
const invalido = mensagem => { throw new ErroJogo(400, mensagem); };
export function embaralhar(valores, inteiro = randomInt) {
  const resultado = [...valores];
  for (let i = resultado.length - 1; i > 0; i--) {
    const j = inteiro(i + 1);
    [resultado[i], resultado[j]] = [resultado[j], resultado[i]];
  }
  return resultado;
}
export const compromissoDe = (sal, ordem) => createHash('sha256').update(`${sal}:${ordem.join(',')}`).digest('hex');
export function novoJogo(cartelas = []) {
  const agora = new Date();
  const data = agora.toISOString().replace(/[-:]/g, '');
  const ordem = embaralhar(Array.from({ length: 75 }, (_, i) => i + 1));
  const sal = randomBytes(16).toString('hex');
  return { jogoId: `J-${data.slice(0, 8)}-${data.slice(9, 13)}-${randomBytes(2).toString('hex')}`, status: 'aberto', compromisso: compromissoDe(sal, ordem), sorteadas: [], pendente: null, vencedores: [], pedidos: [], revelado: null, ordem, sal, cartelas: structuredClone(cartelas) };
}
export function visaoPublica(jogo, online = new Set()) {
  return { jogoId: jogo.jogoId, status: jogo.status, compromisso: jogo.compromisso, sorteadas: [...jogo.sorteadas], total: 75, jogadoresOnline: online.size, vencedores: structuredClone(jogo.vencedores), revelado: structuredClone(jogo.revelado) };
}
export function visaoAdmin(jogo, online = new Set()) {
  const sorteadas = new Set(jogo.sorteadas);
  return { ...visaoPublica(jogo, online), pedidos: structuredClone(jogo.pedidos ?? []), pendente: structuredClone(jogo.pendente), cartelas: jogo.cartelas.map(c => ({ ...structuredClone(c), online: online.has(c.id), faltam: c.numeros.filter(n => n !== 0 && !sorteadas.has(n)).length })) };
}
export function cartelaPorToken(jogo, token) {
  const c = jogo.cartelas.find(c => c.token === token);
  return c ? { id: c.id, dono: c.dono, numeros: [...c.numeros], jogoId: jogo.jogoId, vencedor: jogo.vencedores.some(v => v.cartelaId === c.id) } : null;
}
export function criarCartelas(jogo, dono, quantidade) {
  if (jogo.status !== 'aberto') conflito('As cartelas só podem ser criadas com o jogo aberto.');
  if (typeof dono !== 'string' || !dono.trim() || dono.trim().length > 40) invalido('Informe um nome com 1 a 40 caracteres.');
  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 50) invalido('A quantidade deve ser um inteiro de 1 a 50.');
  const numerosExistentes = new Set(jogo.cartelas.map(c => c.numeros.join(',')));
  const ids = new Set(jogo.cartelas.map(c => c.id));
  const tokens = new Set(jogo.cartelas.map(c => c.token));
  const criadas = [];
  for (let k = 0; k < quantidade; k++) {
    let numeros, chave;
    do {
      numeros = Array(25).fill(0);
      for (let col = 0; col < 5; col++) {
        const coluna = embaralhar(Array.from({ length: 15 }, (_, i) => col * 15 + i + 1)).slice(0, col === 2 ? 4 : 5).sort((a, b) => a - b);
        let i = 0;
        for (let linha = 0; linha < 5; linha++) if (linha !== 2 || col !== 2) numeros[linha * 5 + col] = coluna[i++];
      }
      chave = numeros.join(',');
    } while (numerosExistentes.has(chave));
    numerosExistentes.add(chave);
    let id, token;
    do { id = Array.from({ length: 6 }, () => ALFABETO[randomInt(ALFABETO.length)]).join(''); } while (ids.has(id));
    ids.add(id);
    do { token = randomBytes(16).toString('hex'); } while (tokens.has(token));
    tokens.add(token);
    criadas.push({ id, token, dono: dono.trim(), numeros, criadaEm: new Date().toISOString() });
  }
  jogo.cartelas.push(...criadas);
  return structuredClone(criadas);
}
export function removerCartela(jogo, id) {
  if (jogo.status !== 'aberto') conflito('As cartelas só podem ser removidas com o jogo aberto.');
  const indice = jogo.cartelas.findIndex(c => c.id === id);
  if (indice < 0) throw new ErroJogo(404, 'Cartela não encontrada.');
  jogo.cartelas.splice(indice, 1);
}
export function encerrar(jogo) {
  jogo.status = 'encerrado';
  jogo.pendente = null;
  jogo.revelado = { sal: jogo.sal, ordem: [...jogo.ordem] };
  return visaoPublica(jogo);
}
export function proxima(jogo) {
  if (jogo.status === 'encerrado') conflito('O jogo está encerrado.');
  if (jogo.sorteadas.length >= 75) conflito('Todas as 75 bolas já saíram.');
  if (!jogo.pendente) {
    jogo.status = 'em-andamento';
    jogo.pendente = { numero: jogo.ordem[jogo.sorteadas.length], indice: jogo.sorteadas.length + 1 };
  }
  return { ...jogo.pendente, total: 75 };
}
export function mostrada(jogo, indice) {
  if (jogo.status === 'encerrado' || !jogo.pendente || jogo.pendente.indice !== indice) conflito('O índice não corresponde à bola pendente.');
  const { numero } = jogo.pendente;
  jogo.sorteadas.push(numero);
  jogo.pendente = null;
  // Depois da 75ª bola o jogo continua aberto a pedidos de BINGO; quem encerra é o host.
  return { numero, indice, sorteadas: [...jogo.sorteadas] };
}
export function pedirBingo(jogo, token, marcados, ultimoPedido, agora = Date.now()) {
  const cartela = jogo.cartelas.find(c => c.token === token);
  if (!cartela) throw new ErroJogo(404, 'Cartela não encontrada.');
  if (jogo.status !== 'em-andamento') conflito('O jogo não está em andamento.');
  if (ultimoPedido != null && agora - ultimoPedido < 3000) throw new ErroJogo(429, 'Aguarde 3 segundos antes de pedir novamente.');
  if (!Array.isArray(marcados) || !marcados.every(Number.isInteger)) invalido('Informe os números marcados.');
  const sorteadas = new Set(jogo.sorteadas);
  const marcas = new Set(marcados);
  const jaVencedor = jogo.vencedores.some(v => v.cartelaId === cartela.id);
  let motivo;
  if (!jaVencedor) {
    if (!cartela.numeros.every(n => n === 0 || (marcas.has(n) && sorteadas.has(n)))) {
      motivo = marcados.some(n => n !== 0 && !sorteadas.has(n)) ? 'Há números marcados que ainda não saíram.' : 'A cartela ainda não está completa.';
    }
  }
  const valido = !motivo;
  const indice = jogo.sorteadas.length;
  const numero = jogo.sorteadas.at(-1) ?? null;
  const pedido = { cartelaId: cartela.id, dono: cartela.dono, valido, ...(motivo && { motivo }), indice, numero, em: new Date(agora).toISOString() };
  jogo.pedidos ??= [];
  jogo.pedidos.push(pedido);
  if (jogo.pedidos.length > 200) jogo.pedidos.splice(0, jogo.pedidos.length - 200);
  let vencedor;
  if (valido && !jaVencedor) {
    vencedor = { cartelaId: cartela.id, dono: cartela.dono, numero, indice };
    jogo.vencedores.push(vencedor);
  }
  return { resposta: { valido, ...(jaVencedor && { jaVencedor: true }), ...(motivo && { motivo }) }, pedido, vencedor };
}
