# Relatório das armas: espalhamento, recuo e números (Plante a Bomba)

Atualizado em 27/12/2026. Os valores vêm direto do jogo (função `bombSpread`), e valem para o Plante a Bomba, o mata-mata estilo bomba e o Campo de treino.

## Como ler
- **Espalhamento:** o quanto o tiro pode desviar da mira. 0,010 é muito preciso, 0,100 já erra bastante de média distância. Para ter ideia: a 20 m, 0,010 dá cerca de 20 cm de desvio para cada lado.
- **Parado:** 1º tiro, parado. **5 / 9 seguidos:** depois de 5 ou 9 tiros sem parar. **Andando:** correndo quase no máximo. **No ar:** pulando ou logo depois de cair (0,35 s).
- **Recuo:** cada tiro sobe a mira. No tiro a tiro ela volta sozinha; na automática só volta quando solta o dedo.
- Os valores de andar e pular já estão com a redução de 70% que foi pedida.

## Tabela

### Pistolas

| Arma | Tipo | No Plante a Bomba | Lado | Preço | Dano | Cabeça | Cadência (s) | Pente | Parado | 5 seguidos | 9 seguidos | Andando | No ar | Com mira (parado / andando) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Faísca | tiro a tiro | sim | Alien | $0 | 12.5 | ×1.6 | 0.15 | 12 | 0.002 | 0.021 | 0.036 | 0.064 | 0.118 | - |
| Vespa | rajada 3 | sim | os dois | $400 | 17 | ×2 | 0.065 | 12 | 0.005 | 0.058 | 0.100 | 0.179 | 0.331 | - |
| Sussurro | tiro a tiro | sim | Soldado | $500 | 26 | ×4 | 0.2 | 15 | 0.002 | 0.022 | 0.038 | 0.057 | 0.106 | - |
| Coice (Espingarda) | tiro a tiro | sim | os dois | $700 | 11 | ×1.5 | 0.32 | 2 | 0.090 | 0.090 | 0.090 | 0.116 | 0.133 | - |
| Trovão | tiro a tiro | sim | os dois | $800 | 55 | ×2 | 0.5 | 6 | 0.001 | 0.017 | 0.030 | 0.132 | 0.148 | - |

### Médias (submetralhadoras)

| Arma | Tipo | No Plante a Bomba | Lado | Preço | Dano | Cabeça | Cadência (s) | Pente | Parado | 5 seguidos | 9 seguidos | Andando | No ar | Com mira (parado / andando) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Gêmeas | automática | fora | os dois | $1300 | 14 | ×1.8 | 0.05 | 50 | 0.006 | 0.075 | 0.130 | 0.217 | 0.402 | - |
| Colmeia | automática | sim | os dois | $1700 | 12 | ×1.9 | 0.07 | 25 | 0.003 | 0.024 | 0.042 | 0.102 | 0.189 | - |

### Médias (espingardas)

| Arma | Tipo | No Plante a Bomba | Lado | Preço | Dano | Cabeça | Cadência (s) | Pente | Parado | 5 seguidos | 9 seguidos | Andando | No ar | Com mira (parado / andando) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Martelo (Espingarda) | tiro a tiro | sim | os dois | $1100 | 12 | ×1.5 | 0.85 | 6 | 0.075 | 0.075 | 0.075 | 0.097 | 0.111 | - |
| Tufão (Espingarda) | espingarda | sim | os dois | $2000 | 9 | ×1.4 | 0.3 | 8 | 0.085 | 0.085 | 0.085 | 0.109 | 0.126 | - |

### Médias (pesadas)

| Arma | Tipo | No Plante a Bomba | Lado | Preço | Dano | Cabeça | Cadência (s) | Pente | Parado | 5 seguidos | 9 seguidos | Andando | No ar | Com mira (parado / andando) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Tambor | automática | fora | os dois | $2300 | 17 | ×1.8 | 0.08 | 80 | 0.022 | 0.071 | 0.111 | 0.153 | 0.273 | - |
| Moedor (Supermetralhadora) | automática | sim | os dois | $3200 | 9 | ×1.5 | 0.045 | 150 | 0.004 | 0.013 | 0.020 | 0.128 | 0.237 | - |

### Fuzis

| Arma | Tipo | No Plante a Bomba | Lado | Preço | Dano | Cabeça | Cadência (s) | Pente | Parado | 5 seguidos | 9 seguidos | Andando | No ar | Com mira (parado / andando) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Tríade | rajada 3 | sim | os dois | $2200 | 24 | ×2.5 | 0.075 | 24 | 0.002 | 0.027 | 0.047 | 0.107 | 0.199 | - |
| Veredito | tiro a tiro | sim | os dois | $2500 | 38 | ×3 | 0.25 | 15 | 0.001 | 0.019 | 0.034 | 0.078 | 0.145 | - |
| Sombra | automática | sim | Soldado | $2700 | 26 | ×2.15 | 0.08 | 20 | 0.002 | 0.016 | 0.027 | 0.107 | 0.199 | - |
| Fúria | automática | sim | Alien | $2900 | 30 | ×4 | 0.1 | 30 | 0.002 | 0.037 | 0.066 | 0.126 | 0.235 | - |
| Titã | automática | fora | os dois | $3500 | 34 | ×4 | 0.11 | 30 | 0.004 | 0.041 | 0.072 | 0.194 | 0.361 | - |

### Snipers

| Arma | Tipo | No Plante a Bomba | Lado | Preço | Dano | Cabeça | Cadência (s) | Pente | Parado | 5 seguidos | 9 seguidos | Andando | No ar | Com mira (parado / andando) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Falcão | automática | sim | os dois | $2000 | 75 | ×2 | 1 | 5 | 0.080 | 0.080 | 0.080 | 0.234 | 0.180 | 0.000 / 0.127 |
| Ceifadora | automática | sim | os dois | $4700 | 120 | ×99 | 1.5 | 5 | 0.080 | 0.080 | 0.080 | 0.234 | 0.180 | 0.000 / 0.127 |

## Ajustes feitos até agora
1. **Recuo novo:** cada tiro sobe a mira conforme a força da arma; tiro a tiro volta sozinho, automática o jogador controla.
2. **Espalhamento andando/pulando:** aumentado bastante (principalmente fuzil e sniper) e depois **reduzido 70%** a pedido.
3. **Campo de treino:** passou a usar as mesmas regras do Plante a Bomba (antes usava a regra antiga, por isso parecia que não espalhava).
4. **Depois de pular:** o tiro ainda espalha por 0,35 s depois de cair.
5. **Moedor:** parado espalhava 11× mais que a Fúria já no 1º tiro. Agora: 0,004 no 1º tiro e 0,020 depois de 9 (base 0,040 → 0,020).
6. **Tiro a tiro (Trovão, Sussurro, Veredito, Faísca):** clicando rápido abriam quase como metralhadora; agora abrem cerca de metade.
7. **Mira assistida:** removida.

## O que observar nos próximos testes
- Força do recuo de cada arma (valores iniciais, sem teste no celular ainda).
- Se o Moedor ficou forte demais parado (ele é mais preciso que a Fúria segurando o tiro).
- Vespa abre mais que as outras pistolas (0,058 em 5 tiros), mas atira de 3 em 3.
