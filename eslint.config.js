import globals from 'globals';

export default [
 {ignores:['dist/**','node_modules/**','public/**']},
 {
  files:['src/**/*.{js,jsx}','api/**/*.js','tests/*.{js,mjs}','eslint.config.js'],
  languageOptions:{
   parserOptions:{ecmaFeatures:{jsx:true}},
   globals:{...globals.browser,...globals.node},
  },
  rules:{
   'no-constant-binary-expression':'error',
   'no-dupe-keys':'error',
   'no-undef':'error',
   'no-unreachable':'error',
   'no-unsafe-finally':'error',
  },
 },
];
