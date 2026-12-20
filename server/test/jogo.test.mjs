import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { novoJogo, criarCartelas, removerCartela, visaoAdmin, visaoPublica, cartelaPorToken, proxima, mostrada, encerrar, pedirBingo } from '../jogo.mjs';

test('cartelas seguem as regras e são únicas', () => {
  const jogo = novoJogo();
  const cartelas = criarCartelas(jogo, '  Maria  ', 50);
  assert.equal(new Set(cartelas.map(c => c.numeros.join(','))).size, 50);
  assert.equal(new Set(cartelas.map(c => c.id)).size, 50);
  assert.equal(new Set(cartelas.map(c => c.token)).size, 50);
  for (const c of cartelas) {
    assert.match(c.id, /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);
    assert.match(c.token, /^[a-f0-9]{32}$/);
    assert.equal(c.dono, 'Maria'); assert.equal(c.numeros.length, 25); assert.equal(c.numeros[12], 0);
    for (let col = 0; col < 5; col++) {
      const numeros = Array.from({ length: 5 }, (_, linha) => c.numeros[linha * 5 + col]).filter(Boolean);
      assert.equal(new Set(numeros).size, numeros.length);
      assert.deepEqual(numeros, [...numeros].sort((a, b) => a - b));
      assert.ok(numeros.every(n => n >= col * 15 + 1 && n <= col * 15 + 15));
    }
    assert.deepEqual(Object.keys(cartelaPorToken(jogo, c.token)).sort(), ['dono', 'id', 'jogoId', 'numeros', 'vencedor']);
  }
  assert.equal(visaoAdmin(jogo).cartelas[0].faltam, 24);
});

test('ordem é permutação e compromisso confere após encerramento', () => {
  const jogo = novoJogo();
  assert.deepEqual([...jogo.ordem].sort((a, b) => a - b), Array.from({ length: 75 }, (_, i) => i + 1));
  assert.equal(visaoPublica(jogo).revelado, null);
  assert.ok(!JSON.stringify(visaoAdmin(jogo)).includes(jogo.sal));
  const publico = encerrar(jogo);
  assert.equal(createHash('sha256').update(`${publico.revelado.sal}:${publico.revelado.ordem.join(',')}`).digest('hex'), publico.compromisso);
});

test('transições, idempotência e conflitos', () => {
  const jogo = novoJogo();
  const [c] = criarCartelas(jogo, 'Ana', 1);
  assert.throws(() => mostrada(jogo, 1), { status: 409 });
  const bola = proxima(jogo);
  assert.equal(jogo.status, 'em-andamento');
  assert.deepEqual(proxima(jogo), bola);
  assert.throws(() => criarCartelas(jogo, 'Ana', 1), { status: 409 });
  assert.throws(() => removerCartela(jogo, c.id), { status: 409 });
  assert.throws(() => mostrada(jogo, 2), { status: 409 });
  mostrada(jogo, 1);
  assert.throws(() => mostrada(jogo, 1), { status: 409 });
  while (jogo.sorteadas.length < 75) { const b = proxima(jogo); mostrada(jogo, b.indice); }
  // a última bola não encerra o jogo: ainda dá para pedir BINGO por ela
  assert.equal(jogo.status, 'em-andamento'); assert.equal(jogo.revelado, null);
  assert.throws(() => proxima(jogo), { status: 409, message: 'Todas as 75 bolas já saíram.' });
  const completa = pedirBingo(jogo, c.token, c.numeros.filter(n => n !== 0), null);
  assert.equal(completa.resposta.valido, true); assert.equal(completa.vencedor.indice, 75);
  encerrar(jogo); assert.equal(jogo.status, 'encerrado'); assert.ok(jogo.revelado);
  assert.throws(() => proxima(jogo), { status: 409 });
  const novo = novoJogo(jogo.cartelas); assert.equal(novo.status, 'aberto'); assert.equal(novo.cartelas.length, 1);
});

test('pedidos de bingo conferem marcas e sorteio, sem vencedores automáticos', () => {
  const jogo = novoJogo();
  const [a, b] = criarCartelas(jogo, 'Ana', 2);
  const marcas = c => c.numeros.filter(Boolean);
  assert.throws(() => pedirBingo(jogo, 'inexistente', [], null), { status: 404 });
  assert.throws(() => pedirBingo(jogo, a.token, [], null), { status: 409 });
  proxima(jogo);
  assert.equal(pedirBingo(jogo, a.token, marcas(a), null, 10000).resposta.motivo, 'Há números marcados que ainda não saíram.');
  assert.equal(pedirBingo(jogo, a.token, [], null, 11000).resposta.motivo, 'A cartela ainda não está completa.');
  assert.throws(() => pedirBingo(jogo, a.token, [], 11000, 13999), { status: 429 });
  const numeros = [...new Set([...marcas(a), ...marcas(b)])];
  jogo.ordem = [...numeros, ...jogo.ordem.filter(n => !numeros.includes(n))];
  jogo.pendente = null;
  for (const n of numeros) { const bola = proxima(jogo); assert.equal(bola.numero, n); mostrada(jogo, bola.indice); }
  assert.deepEqual(jogo.vencedores, []);
  assert.equal(pedirBingo(jogo, a.token, marcas(a).slice(1), null, 15000).resposta.valido, false);
  assert.equal(pedirBingo(jogo, a.token, marcas(a), null, 16000).resposta.valido, true);
  assert.deepEqual(pedirBingo(jogo, a.token, marcas(a), null, 19000).resposta, { valido: true, jaVencedor: true });
  assert.equal(pedirBingo(jogo, b.token, marcas(b), null, 20000).resposta.valido, true);
  assert.deepEqual(jogo.vencedores.map(v => v.cartelaId), [a.id, b.id]);
  assert.equal(cartelaPorToken(jogo, a.token).vencedor, true);
  for (let i = 0; i < 210; i++) pedirBingo(jogo, a.token, marcas(a), null, 30000 + i);
  assert.equal(jogo.pedidos.length, 200);
  assert.deepEqual(novoJogo(jogo.cartelas).pedidos, []);
});
