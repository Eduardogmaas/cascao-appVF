const base = (process.env.API_URL || 'http://127.0.0.1:3000/api').replace(/\/$/, '');
const unique = Date.now().toString(36);
async function request(path, { method = 'GET', token, body, expected = 200 } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: {
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: 'Bearer ' + token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const raw = await response.text();
  let data;
  try { data = raw ? JSON.parse(raw) : {}; } catch { throw new Error(path + ': resposta não JSON: ' + raw.slice(0, 300)); }
  if (response.status !== expected) {
    throw new Error(path + ': esperado HTTP ' + expected + ', recebido ' + response.status + ' — ' + JSON.stringify(data));
  }
  if (expected < 400 && data.ok === false) throw new Error(path + ': ' + JSON.stringify(data));
  return data.data;
}
function assert(condition, message) { if (!condition) throw new Error(message); }
async function register(type, city, suffix) {
  const result = await request('/auth/register', {
    method: 'POST', expected: 201,
    body: {
      nome: 'CI ' + suffix,
      email: 'ci-' + suffix + '-' + unique + '@example.test',
      senha: 'Teste-Cascao-2026',
      telefone: '46999990000',
      tipo: type,
      cidade: city,
      areaAtuacao: city + ' e região',
      experiencia: 'Perfil de teste automatizado',
      precoBase: 30,
    },
  });
  assert(result?.token && result?.user?.id, 'Cadastro não retornou usuário e token');
  return result;
}

console.log('1/8 — cadastro de tutor e DogWalker');
const tutor = await register('tutor', 'Cascavel', 'tutor');
const walker = await register('dogwalker', 'Cascavel', 'walker');
const otherCityWalker = await register('dogwalker', 'Toledo', 'toledo');

console.log('2/8 — login e isolamento por cidade');
const login = await request('/auth/login', {
  method: 'POST',
  body: { email: 'ci-tutor-' + unique + '@example.test', senha: 'Teste-Cascao-2026' },
});
assert(login?.token, 'Login não retornou token');
const listed = await request('/dogwalkers', { token: login.token });
assert(listed.some((item) => item.id === walker.user.id), 'DogWalker da mesma cidade não apareceu');
assert(!listed.some((item) => item.id === otherCityWalker.user.id), 'DogWalker de outra cidade apareceu indevidamente');

console.log('3/8 — cadastro de cão e disponibilidade semanal');
const dog = await request('/dogs', {
  method: 'POST', token: tutor.token, expected: 201,
  body: { nome: 'Cão de CI', raca: 'SRD', porte: 'medio', idade: 3, nivelEnergia: 'medio', restricoes: '' },
});
assert(dog?.id, 'Cadastro do cão não retornou ID');
const targetDate = new Date();
targetDate.setUTCDate(targetDate.getUTCDate() + 2);
const date = targetDate.toISOString().slice(0, 10);
const dayNames = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
const availability = Object.fromEntries(dayNames.map((day) => [day, false]));
availability[dayNames[targetDate.getUTCDay()]] = true;
await request('/dogwalkers/availability', { method: 'PUT', token: walker.token, body: availability });
const savedAvailability = await request('/dogwalkers/availability', { token: walker.token });
assert(savedAvailability[dayNames[targetDate.getUTCDay()]] === true, 'Disponibilidade não foi persistida');

console.log('4/8 — solicitação e fila pendente');
const walk = await request('/walks', {
  method: 'POST', token: tutor.token, expected: 201,
  body: {
    dogwalkerId: walker.user.id,
    caoId: dog.id,
    data: date,
    horaInicio: '10:00',
    duracao: 30,
    local: 'Endereço de teste automatizado',
    exclusividade: false,
  },
});
assert(walk?.id && walk.status === 'pendente', 'Passeio não foi criado como pendente');
const pending = await request('/walks/pending', { token: walker.token });
assert(pending.some((item) => item.id === walk.id), 'Solicitação não apareceu na fila do DogWalker');

console.log('5/8 — aceite, início e conclusão');
await request('/walks/' + walk.id + '/respond', { method: 'PUT', token: walker.token, body: { decision: 'accept' } });
await request('/walks/' + walk.id + '/start', { method: 'PUT', token: walker.token, body: {} });
await request('/walks/' + walk.id + '/finish', { method: 'PUT', token: walker.token, body: {} });

console.log('6/8 — histórico, avaliação e perfil público');
const tutorHistory = await request('/walks/history', { token: tutor.token });
assert(tutorHistory.some((item) => item.id === walk.id && item.status === 'realizado'), 'Passeio concluído não apareceu no histórico do tutor');
await request('/walks/' + walk.id + '/review', {
  method: 'POST', token: tutor.token, expected: 201,
  body: { nota: 5, comentario: 'Teste funcional automatizado' },
});
await request('/walks/' + walk.id + '/review', {
  method: 'POST', token: tutor.token, expected: 409,
  body: { nota: 5, comentario: 'Avaliação duplicada' },
});
const profile = await request('/dogwalkers/' + walker.user.id, { token: tutor.token });
assert(Number(profile.notaMedia) === 5 && Number(profile.totalAvaliacoes) === 1, 'Nota média/quantidade de avaliações não atualizou');

console.log('7/8 — proteção do histórico e permissões');
await request('/dogs/' + dog.id, { method: 'DELETE', token: tutor.token, expected: 409 });
await request('/dogs', { token: walker.token, expected: 403 });
await request('/walks/pending', { token: tutor.token, expected: 403 });

console.log('8/8 — smoke tests concluídos');
console.log(JSON.stringify({ ok: true, tutorId: tutor.user.id, dogWalkerId: walker.user.id, dogId: dog.id, walkId: walk.id, date }, null, 2));
