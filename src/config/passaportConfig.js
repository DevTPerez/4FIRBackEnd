// passaportConfig.js

const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const userModels = require('../models/models');

const passportConfig = (passport) => {
  passport.use(new LocalStrategy(
    async (username, password, done) => {
      try {
        const user = await userModels.userQuery(username);

        if (!user || !user[0]) {
          return done(null, false, { message: 'Usuário não encontrado' });
        }
        const passwordMatch = await bcrypt.compare(password, user[0].pi_password);

        if (!passwordMatch) {
          return done(null, false, { message: 'Senha incorreta' });
        }

        return done(null, user[0]);

      } catch (error) {
        return done(error);
      }
    }
  ));

  passport.serializeUser((user, done) => {
    done(null, user.pi_employee_id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await userModels.userQueryById(id); 
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });
};


module.exports = passportConfig;

