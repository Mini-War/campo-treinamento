# Testes do tutorial (porta 8150)

- `node tut_pc.js pc <pasta>`: tutorial inteiro no PC (teclado e mouse) com fotos na pasta.
- `node tut_pc.js cel <pasta>`: o mesmo no celular (Pixel 7 deitado, toques).
- `node flows.js <pasta>`: pular, refazer pelo ☰ e pelas Configurações, prêmio e presente só uma vez.
- `node conta_bv.js`: com conta. Precisa do "Supabase de mentira" (`supabase/testes/mock.js`) nas portas 8151 (site) e 8152 (API), (copie o mock.js e troque 8080→8151, 8081→8152 e mwtest→mwbv), usando o banco `mwbv` criado por `sh supabase/testes/rodar_boas_vindas.sh`.
