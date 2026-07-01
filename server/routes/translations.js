const express = require('express');
const router = express.Router();

const translations = {
  hy: {
    LOGIN: "Մուտք Գործել", USERNAME: "Օգտանուն", PASSWORD: "Գաղտնաբառ", EMAIL: "Էլ. Փոստ",
    REMEMBER_ME: "Հիշել ինձ", FORGOT_PASSWORD: "Մոռացե՞լ եք գաղտնաբառը", SIGN_UP: "Գրանցվել",
    NO_ACCOUNT: "Դեռ հաշիվ չունե՞ք", HAVE_ACCOUNT: "Արդեն հաշիվ ունե՞ք", PREFERRED_LANGUAGE: "Նախընտրելի Լեզու"
  },
  en: {
    LOGIN: "Login", USERNAME: "Username", PASSWORD: "Password", EMAIL: "Email",
    REMEMBER_ME: "Remember me", FORGOT_PASSWORD: "Forgot password?", SIGN_UP: "Sign up",
    NO_ACCOUNT: "Don't have an account?", HAVE_ACCOUNT: "Already have an account?", PREFERRED_LANGUAGE: "Preferred Language"
  },
  ru: {
    LOGIN: "Войти", USERNAME: "Имя пользователя", PASSWORD: "Пароль", EMAIL: "Эл. почта",
    REMEMBER_ME: "Запомнить меня", FORGOT_PASSWORD: "Забыли пароль?", SIGN_UP: "Зарегистрироваться",
    NO_ACCOUNT: "Нет аккаунта?", HAVE_ACCOUNT: "Уже есть аккаунт?", PREFERRED_LANGUAGE: "Предпочтительный язык"
  },
  es: {
    LOGIN: "Iniciar Sesión", USERNAME: "Nombre de Usuario", PASSWORD: "Contraseña", EMAIL: "Correo Electrónico",
    REMEMBER_ME: "Recordarme", FORGOT_PASSWORD: "¿Olvidaste tu contraseña?", SIGN_UP: "Registrarse",
    NO_ACCOUNT: "¿No tienes una cuenta?", HAVE_ACCOUNT: "¿Ya tienes una cuenta?", PREFERRED_LANGUAGE: "Idioma Preferido"
  },
  fr: {
    LOGIN: "Se Connecter", USERNAME: "Nom d'Utilisateur", PASSWORD: "Mot de Passe", EMAIL: "E-mail",
    REMEMBER_ME: "Se Souvenir de Moi", FORGOT_PASSWORD: "Mot de Passe Oublié?", SIGN_UP: "S'Inscrire",
    NO_ACCOUNT: "Vous n'avez pas de compte?", HAVE_ACCOUNT: "Vous avez déjà un compte?", PREFERRED_LANGUAGE: "Langue Préférée"
  }
};

router.get('/:lang', (req, res) => {
  const lang = req.params.lang;
  res.json(translations[lang] || translations.en);
});

module.exports = router;
