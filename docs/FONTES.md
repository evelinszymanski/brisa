# Brisa: fontes verificadas

Cada explicação do site cita uma ou mais fontes desta lista pelo **ID** (coluna da esquerda). Os mesmos IDs estão em `lib/references.ts`, e o teste `tests/unit/explanations.test.ts` falha se uma explicação em `messages/*.json` citar um ID inexistente ou ainda **não verificado**.

- **Verificada** = a página ou o PDF foi lido de fato e o trecho abaixo foi copiado dele (acesso em 13/12/2026).
- **Pendente** = só foi visto em resumos de busca ou o site bloqueou o acesso automático. **Nada no site pode depender de uma fonte pendente** até alguém abrir o link no navegador e confirmar o trecho.

---

## 1. Balneabilidade

| ID | Fonte | Trecho verificado |
|---|---|---|
| `ima-portal` | IMA-SC, Portal de Balneabilidade · https://balneabilidade.ima.sc.gov.br/ | "Um ponto é considerado próprio quando em 4 das últimas 5 coletas [a *E. coli* é] inferior a 800 […] ressalvada também a condição que o resultado mais recente seja inferior a 2.000 NMP/100mL." · "Chuvas intensas podem afetar o resultado da balneabilidade em função da lavagem de vias públicas". A legenda do mapa mostra "Coleta suspensa" e "Ponto temporariamente sem coleta". |
| `ima-informacoes` | IMA-SC, Informações sobre balneabilidade · https://www.ima.sc.gov.br/informacoes-balneabilidade/ | "Própria: quando em 80% ou mais […] no máximo 800 Escherichia coli" · "Imprópria: […] na última coleta […] superior a 2000" · cita como fator a "incidência pluviométrica nas últimas 24 horas no local". |
| `ima-cronograma` | IMA-SC, Cronogramas e coletas · https://www.ima.sc.gov.br/cronogramas-e-coletas/ | "Durante a alta temporada, de outubro a março, a pesquisa é realizada todas as semanas. De abril a setembro, o monitoramento ocorre mensalmente." · "As coletas são realizadas sempre no período matutino." |
| `ima-complementar` | IMA-SC, Monitoramento complementar · https://balneabilidade.ima.sc.gov.br/complementar | Os pontos "não integram a classificação dos pontos do Programa de Monitoramento de Balneabilidade" · "Em geral, esses locais não atendem aos critérios […] CONAMA nº 274/2000". |
| `conama-274` | CONAMA, Resolução nº 274/2000 (texto integral na LegisWeb) · https://www.legisweb.com.br/legislacao/?id=97508 | Art. 2º: categorias "própria" e "imprópria". §1º c): "Satisfatória" com 80% ou mais de um conjunto de cinco semanas com no máximo 800 *E. coli*/100 mL. §4º b): imprópria quando o "valor obtido na última amostragem for superior a […] 2000 *Escherichia coli*". Art. 4º: a deterioração por lavagem de vias pela chuva deve ser mencionada no boletim. **Não há regra de 24 h.** |
| `semil-sp` | Governo de SP, SEMIL, *Balneabilidade* · https://semil.sp.gov.br/educacaoambiental/prateleira-ambiental/balneabilidade/ | "Evitar entrar no mar após a ocorrência de chuvas de maior intensidade, pois elas levam a água das ruas e de rios urbanos para o mar, aumentando a chance de contaminação." (sem número de horas) |
| `epa-beach` | US EPA, *What affects human health at the beach* · https://www.epa.gov/beaches/what-affects-human-health-beach | "Avoid swimming […] at urban beaches after a heavy rainfall." |

**Divergências registradas**
- Temporada: o cronograma do IMA diz **outubro a março**; a página de informações fala em semanal de novembro a março. O Brisa segue o cronograma (`ima-cronograma`), que é a página mais específica.
- Dia de divulgação: **não há dia fixo** confirmado ("sexta" saiu do plano).
- `INDETERMINADO`: aparece na API, mas não no portal. O Brisa mostra "sem classificação" e não inventa definição.

## 2. Índice UV

| ID | Fonte | Trecho verificado |
|---|---|---|
| `inema-cptec` | INEMA-BA, *Previsão dos Índices de Radiação Ultravioleta*, 05–11/01/2026 (faixas do CPTEC/INPE) · https://www.ba.gov.br/inema/sites/site-inema/files/2026-01/Boletim%20de%20Previs%C3%A3o%20de%20IUVs%20%2805-01-2026%29.pdf | "O Índice Ultravioleta (IUV) é um padrão internacional de medida da intensidade da radiação ultravioleta (UV) incidente sobre a superfície da Terra e relevante aos efeitos sobre a pele humana." · "De acordo com recomendações da Organização Mundial da Saúde (OMS), esses valores são agrupados em categorias": BAIXA "<2" · MODERADA "3 a 5" · ALTA "6 a 7" · MUITO ALTA "8 a 10" · EXTREMA "> 11" (Fonte: CPTEC/INPE), cores verde, amarelo, laranja, vermelho e roxo. "O IUV é apresentado como um número inteiro." (Os sinais "<2" e "> 11" deixam 2 e 11 sem faixa explícita; o Brisa usa 0–2 e 11+, como a AEMET e o IPMA.) |
| `who-uv` | OMS, *Radiation: The ultraviolet (UV) index* (Q&A) · https://www.who.int/news-room/questions-and-answers/item/radiation-the-ultraviolet-(uv)-index | Resumo em 3 níveis: 0–2 "You can safely enjoy being outside!"; 3–7 "Seek shade during midday hours! Slip on a shirt, slop on sunscreen and slap on hat!"; 8+ "Avoid being outside during midday hours!" · "protective measures are recommended" a partir de 3. |
| `epa-uv` | US EPA, *UV Index Scale* · https://www.epa.gov/sunsafety/uv-index-scale-1 | Faixas 1–2 Low · 3–7 Moderate to High · 8+ Very High to Extreme; "conforms with international guidelines […] WHO". |
| `aemet-uv` | AEMET, *Radiación UV: ayuda* · https://www.aemet.es/es/eltiempo/prediccion/radiacionuv/ayuda | "el verde para UVI bajo (entre 0 y 2), el amarillo para UVI moderado (entre 3 y 5)", "el naranja con un riesgo alto (entre 6 y 7)", "el rojo para UVI muy alto (entre 8 y 10) y el morado para UVI extremo (superior a 11)" · "no exponerse al sol en las horas centrales del día". |
| `ipma-uv` | IPMA, *Guia UV* (2019) · https://ipma.pt/bin/docs/institucionais/guia-uv-2019.pdf | Tabela com BAIXO, MODERADO (3–5), ELEVADO (6–7), MUITO ELEVADO (8–10), EXTREMO (11+), citando WMO/WHO/UNEP · "Não apanhas um 'escaldão' se estiveres dentro de água. Errado" · "A protecção melhor e mais barata é a sombra". (Português europeu: usar só como fonte, nunca copiar a redação.) |
| `open-meteo-docs` | Open-Meteo, *Weather Forecast API* · https://open-meteo.com/en/docs | `uv_index`: "average of the preceding hour" · `apparent_temperature`: "perceived feels-like temperature combining wind chill factor, relative humidity and solar radiation". |

**Decisão:** a régua do site usa as **5 faixas** (CPTEC/INPE, AEMET, IPMA, EPA) com as cores padrão. A frase de proteção cita a OMS ("a partir de 3").

## 3. Calor

| ID | Fonte | Trecho verificado |
|---|---|---|
| `nws-heat-ama` | NWS Amarillo, *Heat Index* · https://www.weather.gov/ama/heatindex | Faixas: Caution 80–90 °F · Extreme Caution 90–103 °F · Danger 103–124 °F · Extreme Danger ≥ 125 °F. Equação "Heat Index = -42.379 + (2.04901523*T) + (10.14333127*RH) - (.22475541*T*RH) …". |
| `nws-heat-safety` | NWS, *Heat Index* (segurança) · https://www.weather.gov/safety/heat-index | Os valores valem para a sombra; sol direto pode aumentá-los "up to 15°F". |
| `rothfusz-1990` | L. P. Rothfusz, *The Heat Index "Equation"*, NWS Technical Attachment SR 90-23 (1990) · https://www.weather.gov/media/oun/wxsafety/summerwx/heatindex.pdf | Coeficientes completos da regressão (T em °F, R em % inteira) · "the heat index value (HI) has an error of ±1.3°F" · o vento está embutido no modelo: "It is assumed to be 5 knots". |

**Decisão:** o `apparent_temperature` do Open-Meteo **inclui radiação solar** (não é Steadman/BoM, como o plano dizia). Por isso as faixas do NWS só se aplicam ao heat index que o Brisa calcula a partir de temperatura e umidade.

## 4. Mar e vento

| ID | Fonte | Trecho verificado |
|---|---|---|
| `open-meteo-marine` | Open-Meteo, *Marine Weather API* · https://open-meteo.com/en/docs/marine-weather-api | "Accuracy at coastal areas is limited. This is not suitable for coastal navigation". |
| `open-meteo-terms` | Open-Meteo, *Terms* e *Licence* · https://open-meteo.com/en/terms · https://open-meteo.com/en/licence | "You may only use the free API services for non-commercial purposes" (anúncios e assinaturas contam como uso comercial; menos de 10.000 chamadas/dia) · CC BY 4.0 · "You must include a link next to any location Open-Meteo data are displayed", texto "Weather data by Open-Meteo.com". |
| `wmo-3700` | WMO, código 3700 (estado do mar), reproduzido pela NOAA/NODC · https://www.nodc.noaa.gov/OC5/WOD/CODES/s_18_sea_state.html | 0 Calm (glassy) 0 m · 1 Calm (rippled) 0–0,1 · 2 Smooth (wavelets) 0,1–0,5 · 3 Slight 0,5–1,25 · 4 Moderate 1,25–2,5 · 5 Rough 2,5–4 · 6 Very rough 4–6 · 7 High 6–9 · 8 Very high 9–14 · 9 Phenomenal > 14. O valor exato do limite fica na categoria de baixo. |
| `wmo-faq` | WMO, Marine Meteorology FAQ · https://old.wmo.int/extranet/pages/prog/amp/mmop/faq.html | "WMO does not recommend the use of sea state [in forecasts] as it recommends using wave height". |
| `nws-beaufort` | NWS Miami, *Beaufort Wind Scale* · https://www.weather.gov/mfl/beaufort | Nomes em inglês: Calm, Light Air, Light Breeze, Gentle Breeze, Moderate Breeze, Fresh Breeze, Strong Breeze, Near Gale, Gale, Severe Gale, Storm, Violent Storm, Hurricane. |
| `brisa-metodo` | Método do próprio Brisa (página "Como ler os dados") | Definição **geométrica** de terral, maral e lateral a partir da orientação da praia (OSM). Não afirma nada sobre o efeito no mar. |

**Decisão:** a altura das ondas em metros é o dado principal; o termo do código 3700 aparece só como apoio (`wmo-faq`).

## 5. Segurança no mar

| ID | Fonte | Trecho verificado |
|---|---|---|
| `noaa-rip` | NOAA Ocean Today, *Rip Currents* (EN e transcrição em ES) · https://oceantoday.noaa.gov/ripcurrents/ | Sinais: "a channel of churning, choppy water", "a noticeable difference in color", "a line of foam, seaweed, or debris moving steadily out to sea", "a break in the incoming wave pattern" · "Stay calm, don't fight the current. Swim sideways out of the current and parallel to the shore, then at an angle back to the shore" · "float or calmly tread water" · "face the shore, wave your arms, and yell for help" · "do not try to rescue them yourself… get a lifeguard or call 911… throw a life preserver". ES: "corriente de resaca", "Mantenga la calma, no luche contra la corriente", "NO TRATE de rescatarla usted mismo". |
| `nws-rip` | NWS, *Rip Current Safety* · https://www.weather.gov/safety/ripcurrent | "Only swim at a beach with lifeguards" · "Rip currents often form on calm, sunny days". |
| `cbmpr-rip` | AEN-PR, citando o Corpo de Bombeiros do Paraná · https://www.parana.pr.gov.br/aen/Noticia/Verao-Maior-bombeiros-alertam-para-prevencao-de-afogamentos-nas-correntes-de-retorno | "Normalmente, a corrente está onde não há formação de ondas." · "Não tente nadar contra a corrente" · "nadar paralelo à praia até sair da faixa da corrente" · "acene por ajuda" · "acione imediatamente os guarda-vidas ou o telefone 193" · "Muitas pessoas se afogam tentando ajudar outras." |
| `cbmsc-nsc` | NSC Total, citando o CBMSC · https://www.nsctotal.com.br/cotidiano/como-identificar-as-correntes-de-retorno-responsaveis-pela-maioria-dos-afogamentos-em-sc | Correntes de retorno são o principal fator de risco de afogamento em SC; os trechos são "demarcados com bandeiras vermelhas"; "nade paralelamente à praia ou flutue até a ajuda chegar". |
| `cbmsc-home` | Corpo de Bombeiros Militar de SC · https://www.cbm.sc.gov.br/ | Telefone de emergência **193** ("LIGAR 193"). |
| `cbmsc-verao` | CBMSC, *Estação Verão 2026/2027* · https://www.cbm.sc.gov.br/index.php/area-noticias-geral/noticias-institucionais/cbmsc-inicia-estacao-verao-2026-2027 | Operação de 17/12 a 14/02, com pós-temporada até 28/03/2027. Os postos de guarda-vidas aparecem no app **CBMSC Cidadão** (não há lista na web). |
| `maldita-rip` | Maldita.es, citando Salvamento Marítimo (Espanha) · https://maldita.es/malditaciencia/20200811/si-las-corrientes-de-retorno-existen-y-nadar-paralelamente-a-la-costa-es-lo-mas-efectivo-para-salir-de-ellas/ | "corriente de retorno o de resaca" · "nadar pausadamente en paralelo a la costa hasta salir de ella". |

---

## 6. Pendentes: conferir no navegador

O acesso automático foi bloqueado (403 ou conexão recusada). **Até a conferência manual, nada no site usa estes números ou termos.**

| ID provisório | O que confirmar | Link | Situação no site enquanto isso |
|---|---|---|---|
| `cetesb-24h` | Se a CETESB recomenda evitar o banho nas **24 h** após chuva forte | https://cetesb.sp.gov.br/praias/wp-content/uploads/sites/31/2024/06/Apendice-B-Conceitos-e-Metodologias.pdf | O alerta de chuva **não fala em 24 h**: cita o IMA e a SEMIL-SP. |
| `ams-heavy-rain` | Verbete "rain" do *Glossary of Meteorology* da AMS: chuva forte acima de **7,6 mm/h** (0,76 cm/h)? | https://glossary.ametsoc.org/wiki/Rain | O alerta mostra **o valor em mm/h** e não chama a chuva de "forte" até a confirmação. O limite fica em `thresholds.ts` marcado como provisório. A WMO diz que não há definição internacional acordada. |
| `wpc-heat-adjust` | Ajustes da WPC/NWS: fórmula simples abaixo de 80 °F e correções de umidade baixa (< 13 %) e alta (> 85 %) | https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml | O heat index só aparece com T ≥ 27 °C (80 °F) e sem os ajustes; anotado como aproximação de ±1,3 °F (`rothfusz-1990`). |
| `beaufort-pt` | Nomes oficiais da escala Beaufort em português | Marinha do Brasil (DHN/CHM) | O vento aparece em km/h, com rajada e direção, **sem o nome** da escala em PT. |
| `beaufort-es` | Nomes oficiais da escala Beaufort em espanhol | https://web2.aemet.es/documentos/es/conocermas/maritima/escalas_de_viento_y_oleaje.pdf | Mesmo tratamento em ES. |
| `estado-mar-pt-es` | Nomes das categorias do código 3700 (estado do mar) em PT e ES ("mar chão", "marejada"…) | Marinha do Brasil · AEMET (mesmo PDF acima) | Em PT e ES aparece só a altura em metros; os nomes ficam para depois da conferência. |
| `es-termos` | DLE/FundéuRAE: "apta / no apta para el baño", "socorrista" × "salvavidas" × "guardavidas", "terral", gênero de "análisis" (DLE: masculino) | https://dle.rae.es/ · https://www.fundeu.es/ | Os termos atuais do glossário ficam marcados como provisórios em `messages/glossary.md`. |

> Quem conferir uma destas fontes copia o trecho para a tabela da seção correspondente, troca o status em `lib/references.ts` para `verified` e só então usa o dado no site.
