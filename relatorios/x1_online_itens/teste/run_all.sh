#!/bin/bash
# roda o teste de itens online em lotes (a máquina tem pouca memória)
cd "$(dirname "$0")"
OUT=${OUT:-new_all.log}; : > $OUT
for L in sapatos,supersalto,retorno,teleporte caixavel,fumacas,bombardeio,portal flashparede,raiox,drone,sentinela fios,torreta,telefixo,escudo ancora,pulseira,barreira,estacao; do
  timeout 1500 node itens_online.js ${MODE:-x1} ${MAP:-nacar1} $L >> $OUT 2>&1
done
echo FIM >> $OUT
