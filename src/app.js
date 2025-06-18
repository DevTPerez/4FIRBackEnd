const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const passport = require('passport');
const flash = require('connect-flash');
const session = require('express-session');
const Redis = require('ioredis');
const { RedisStore } = require('connect-redis');
const passportConfig = require('./config/passaportConfig');
const cookieParser = require("cookie-parser");
const multer = require('multer');
const path = require('path');


const app = express();
app.use(express.json());
app.use('/assets', express.static('/assets', {
  setHeaders: (res, filePath) => {
    if (!filePath.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) {
      res.status(403).end('Forbidden');
    }
  }
}));

app.use(cookieParser());
console.log("🌐 FRONTEND_URL:", process.env.FRONTEND_URL);

// Configuração da sessão
let sessionStore;
if (process.env.NODE_ENV === 'production') {
  const redisClient = new Redis(process.env.REDIS_URL);

  redisClient.on("connect", () => console.log("✅ Redis conectado"));
  redisClient.on("error", (err) => console.error("❌ Redis ERRO:", err));

  sessionStore = new RedisStore({
    client: redisClient,
    prefix: "sess:", 
  });

  console.log('🔴 Usando Redis para sessão');
} else {
  const MemoryStore = require('memorystore')(session);
  sessionStore = new MemoryStore({ checkPeriod: 86400000 });
  console.log('🟢 Usando MemoryStore para sessão');
}

app.use(
  session({
    store: sessionStore,
    secret: process.env.SESSION_SECRET || 'secretpassword',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'None',
    },
  })
);


const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:3000',
  'https://firtech.pt',
  'https://www.firtech.pt'
].filter(Boolean);


app.use((req, res, next) => {
  if (req.method === 'OPTIONS') {
    const origin = req.headers.origin;
    if (allowedOrigins.includes(origin)) {
      res.header('Access-Control-Allow-Origin', origin);
      res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
      res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept');
      res.header('Access-Control-Allow-Credentials', 'true');
      return res.sendStatus(204);
    } else {
      return res.status(403).send('CORS Forbidden');
    }
  }
  next();
});


app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log("🚫 Bloqueado pelo CORS:", origin);
      callback(new Error("CORS not allowed"));
    }
  },
  credentials: true
}));;

// Usar as rotas
const routes = require('./routes/routes');
app.use('/api', routes);

module.exports = app;
