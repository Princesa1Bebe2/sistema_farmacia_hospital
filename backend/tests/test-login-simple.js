const http = require('http');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3001';
const TEST_USER = process.env.TEST_USER || 'ANA MERCEDES';
const TEST_PASS = process.env.TEST_PASS || 'usuario';
const parsedBaseUrl = new URL(BASE_URL);
const API_HOST = parsedBaseUrl.hostname;
const API_PORT = parsedBaseUrl.port ? Number(parsedBaseUrl.port) : 80;

const data = JSON.stringify({
  nombre_usuario: TEST_USER,
  password: TEST_PASS
});

const options = {
  hostname: API_HOST,
  port: API_PORT,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  },
  timeout: 5000
};

console.log('🔐 Probando login...');
console.log(`📍 URL: ${BASE_URL}/api/auth/login`);
console.log(`👤 Usuario: ${TEST_USER}\n`);

const req = http.request(options, (res) => {
  let body = '';

  res.on('data', (chunk) => {
    body += chunk;
  });

  res.on('end', () => {
    console.log(`✅ Status: ${res.statusCode}`);
    console.log(`📦 Response:\n`);
    try {
      const json = JSON.parse(body);
      console.log(JSON.stringify(json, null, 2));
      
      if (json.success) {
        console.log('\n🎉 Login exitoso!');
        console.log(`🔑 Token: ${json.data.token.substring(0, 50)}...`);
        console.log(`👤 Usuario: ${json.data.usuario.nombre_usuario}`);
        console.log(`🎭 Rol: ${json.data.usuario.rol}`);
      } else {
        console.log('\n❌ Login fallido:', json.message);
      }
    } catch (error) {
      console.log(body);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Error en request:');
  console.error('   Code:', error.code);
  console.error(`   ¿Servidor corriendo en ${BASE_URL}?`);
});

req.on('timeout', () => {
  console.error('⏱️  Timeout - El servidor no responde');
  req.destroy();
});

req.write(data);
req.end();
