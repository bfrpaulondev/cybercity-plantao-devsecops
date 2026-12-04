"use strict";
globalThis.LABS=[
 {title:"Monte a lógica KQL",label:"Executar consulta",controls:[["Evento",["4625 · falha","4624 · sucesso"]],["Limiar",["5 eventos","10 eventos","20 eventos"]]],run:([id,n])=>{
   const min=[5,10,20][n], rows=id?[["ana",3],["svc-backup",1],["admin-lab",1]]:[["ana",2],["svc-backup",8],["admin-lab",16]];
   return "SecurityEvent\n| where TimeGenerated > ago(10m)\n| where EventID == "+(id?4624:4625)+"\n| summarize Ocorrencias=count() by Account, Computer, IpAddress\n| where Ocorrencias >= "+min+"\n\n"+(rows.filter(r=>r[1]>=min).map(r=>r[0]+"   WIN-APP-07   "+r[1]+" eventos").join("\n")||"Nenhum grupo atingiu o limite.");
 }},
 {title:"Compare o tuning",label:"Rodar histórico",controls:[["Política",["Regra original","Limite + contexto","Ignorar toda conta svc-*"]]],run:([i])=>[
  "Regra original → 37 falsos positivos, 2 casos detectados, 0 perdidos.",
  "Exceção contextual (conta + host + janela de manutenção) → 1 falso positivo, 2 casos detectados, 0 perdidos. Revise a exceção após a mudança.",
  "Exclusão ampla → 0 falsos positivos, 1 caso detectado, 1 perdido. Menor volume, mas pior cobertura."][i]},
 {title:"Canal de entrega de incidentes",label:"Simular três entregas",controls:[["Chave",["Nenhuma","ID estável do incidente"]]],run:([i])=>i?
  "INC-LAB-14 ×3 → ticket aberto uma vez, estados seguintes atualizados.\nA chave é estável mesmo quando uma resposta se perde.":
  "INC-LAB-14 ×3 → três tickets abertos.\nSem deduplicação, não dá para distinguir tentativa repetida de novo incidente."},
 {title:"Compare os caminhos",label:"Testar a rota",controls:[["Coletor",["IPv4","IPv6"]],["Estado do filtro",["Original","TCP/443 autorizado"]]],run:([v,f])=>v&&!f?
  "DNS AAAA: OK\nRota IPv6: OK\nTCP/443: timeout no filtro da rede.\nTLS e HTTP: ainda não avaliados.":
  "DNS: OK\nTCP/443: OK\nTLS: certificado válido\nHTTP: "+(v?"403 · revise a permissão da identidade do coletor":"200 · o endpoint aceitou o pedido")},
 {title:"Valide antes de liberar",label:"Auditar configuração",controls:[["Perfil",["Conta admin compartilhada","Conta da API com mínimo privilégio"]],["Backup",["Somente arquivo existente","Restauração verificada"]]],run:([a,b])=>
  "PERMISSÕES: "+(a?"Escopo restrito ao que a API precisa.":"Alerta: excesso de privilégios nas duas bases.")+"\nRECUPERAÇÃO: "+(b?"Teste isolado mostrou dados íntegros.":"Não comprovada: existe arquivo, mas não houve teste.")},
 {title:"Esteira de QA",label:"Executar verificações",controls:[["Dependência",["Versão vulnerável","Versão corrigida"]],["Teste da detecção",["Não executado","Regressão validada"]]],run:([d,t])=>
  "SAST: aprovado\nSCA: "+(d?"aprovado":"falhou: risco crítico")+
  "\nDAST em QA: aprovado\nRegressão: "+(t?"aprovada":"falta evidência")+"\nGate: "+(d&&t?"pronto para revisão de Dev e Ops":"deploy bloqueado")},
 {title:"Quadro de passagem",label:"Gerar próxima ação",controls:[["Caso",["Auditoria na origem","Conta administrativa","Ticket repetido"]]],run:([c])=>[
  "Infra: validar a política, produzir evento de teste e confirmar ingestão no Sentinel.",
  "SOC: preservar evidência de sessão, correlacionar fontes e registrar a próxima checagem.",
  "Integração: reconciliar pelo ID estável e verificar se os retries atualizam o mesmo ticket."][c]}
];
