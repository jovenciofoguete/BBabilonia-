/* lugares-proibidos.js — BBabilônia (12/12/2026)
   Lista partilhada (chat e live): não se pode partilhar bairros, ruas, lugares nem pontos de referência
   (Moçambique: províncias, cidades, distritos e bairros conhecidos; outros países: palavras de morada em português,
   inglês, francês, espanhol, suaíli e chinês, e as cidades principais da região e da China).
   Palavras comuns que também são bairros (Baixa, Manga, Jardim…) só contam depois de "no/na/em/bairro/zona…".
   Também reconhece perguntas sobre entregas ("fazem entrega?", "como vou receber?").
   O servidor tem as mesmas listas (_bb_lugar e _bb_entrega no SQL). Gerado por gerar.py. */
(function () {
  if (window.BBLugares) return;
  function norm(s) { s = String(s || '').toLowerCase(); if (s.normalize) s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); return s; }
  var B = '(^|[^a-z0-9])', F = '(?=$|[^a-z0-9])';
  var RE = [
    new RegExp(B + '(' + "mocimboa\\s+da\\s+praia|maganja\\s+da\\s+costa|patrice\\s+lumumba|george\\s+dimitrov|ressano\\s+garcia|cidade\\s+do\\s+cabo|jardim\\s+tunduru|namutequeliua|sommerschield|alto\\s+da\\s+manga|chicualacuala|dar\\s+es\\s+salaam|paquitequete|cabo\\s+delgado|alto\\s+gingone|cahora\\s+bassa|sangariveira|malhangalene|johannesburg|mussumbuluco|costa\\s+do\\s+sol|alto\\s+molocue|luis\\s+cabral|urbanizacao|minkadjuine|mascarenhas|murrapaniua|joanesburgo|nhamadjessa|espungabera|sussundenga|komatipoort|malhampsene|mecanhelas|vilanculos|mandlakazi|cheringoma|mutava[-\\s]?rex|matola\\s+rio|morrumbene|sanga\\s+lago|marracuene|chamanculo|khongolote|nhamatanda|morrumbala|chirangano|xipamanine|inhassunge|chimbunila|chipangara|textafrica|1\\s+de\\s+maio|inhamizua|mutauanha|maxaquene|matacuane|quissanga|nhamaonha|massingir|manjacaze|inhambane|xiquelene|nelspruit|gorongosa|carrupeia|chibabava|montepuez|metangula|chingodzi|muahivire|inhassoro|malhazine|cape\\s+town|inhamissa|massenger|guangzhou|quelimane|inharrime|mossurize|nicoadala|namacurra|magoanine|mogovolas|ponta\\s+gea|vilankulo|catandica|murrupula|ndlavela|bulawayo|bagamoyo|dongguan|inhagoia|changara|lilongwe|gaborone|boquisso|namicopo|shanghai|chaimite|nhaconjo|ingonane|alto\\s+mae|blantyre|mbombela|mutarara|mukatine|mandimba|marromeu|namacula|muhalaze|chambone|albazine|mocimboa|mafalala|windhoek|massinga|machanga|napipine|natikiri|lulimile|albasine|shenzhen|infulene|zanzibar|mavalane|pretoria|namaacha|kariakoo|lichinga|chiuaula|hangzhou|mossuril|chifunde|zambezia|sandton|mbabane|kampala|xai[-\\s]?xai|chimoio|ulongue|sanjala|brandao|gondola|milange|jangamo|homoine|muecate|muatala|marrere|coalane|zimpeto|meconta|katembe|moatize|macomia|vanduzi|laulane|chibuto|ancuabe|messica|lubango|munhava|mombasa|matundo|manzini|torrone|pandora|nairobi|bandula|nangade|chissui|manhica|angonia|shantou|macossa|cariaco|mahotas|esturro|machava|angoche|nampula|nacaroa|manhaua|sikwama|catembe|marrupa|tsalala|nacala|majune|polana|durban|soalpo|metuge|namapa|zavala|maxixe|chiure|lisboa|pebane|sofala|harare|bilene|chuiba|mahate|ngauma|icidua|kigali|maputo|govuro|hulene|inhaca|balane|rapale|tembwe|matola|maseru|soweto|lalaua|mpadue|macuti|moamba|meluco|monapo|intaka|muanza|balama|lusaka|muembe|chinde|mocuba|muhala|dodoma|natite|namuno|malema|ribaue|cuamba|lugela|chokwe|maraza|niassa|arusha|magude|mutare|mwanza|foshan|luanda|djuba|ndola|erati|pemba|boane|museu|mbeya|songo|mueda|gurue|beira|dondo|memba|zumbo|wimbe|buzi|gaza|yiwu|maua|tete|tofo|ibo" + ')' + F, 'g'),
    new RegExp(B + "(no|na|nos|nas|em|bairro|zona|perto\\s+do|perto\\s+da)" + '\\s+(' + "pioneiros|aeroporto|fronteira|palmeiras|liberdade|shopping|terminal|estoril|estrela|triunfo|central|paragem|fomento|mercado|benfica|centro|jardim|chota|macia|baixa|barra|panda|manga|praia|palma|porto|goto|moma|vila|coop|nova|caia|alto|vaz" + ')' + F, 'g'),
    new RegExp(B + '(' + "rua|avenida|av\\.|bairro|quarteirao|estrada|travessa|praca|largo\\s+d[aoe]s?|beco|rotunda|esquina|predio|edificio|condominio|urbanizacao|endereco|morada|localizacao|coordenadas|google\\s*maps|gps|em\\s+frente\\s+(de|do|da|dos|das|ao|a)|a\\s+frente\\s+(de|do|da)|defronte|ao\\s+lado\\s+(de|do|da|dos|das)|atras\\s+(de|do|da|dos|das)|perto\\s+(de|do|da|dos|das)|proximo\\s+(de|do|da|ao|a)|junto\\s+(a|ao|de|do|da)|na\\s+esquina|loja\\s*(n\\.?\\s*o?|no\\.?|numero|num\\.?|nr\\.?|#)\\s*\\d+|loja\\s+\\d+|\\d+\\s*[oa\u00ba\u00b0\u00aa]?\\.?\\s*andar|andar\\s*\\d+|(primeiro|segundo|terceiro|quarto|quinto|ultimo|r/c)\\s+andar|res\\s*do\\s*chao|casa\\s*(n\\.?\\s*o?|no\\.?|numero)?\\s*\\d+|porta\\s*\\d+|flat\\s*\\d+|quarteirao\\s*\\d+|street|avenue|district|neighbou?rhood|suburb|next\\s+to|opposite|behind\\s+the|near\\s+the|floor\\s*\\d+|\\d+(st|nd|rd|th)\\s+floor|address|landmark|rue|quartier|a\\s+cote\\s+de|en\\s+face\\s+de|derriere|etage|adresse|immeuble|calle|barrio|al\\s+lado\\s+de|enfrente\\s+de|detras\\s+de|piso\\s*\\d+|direccion|mtaa|barabara|karibu\\s+na|mbele\\s+ya|nyuma\\s+ya|ghorofa|anwani|jengo" + ')' + F, 'g'),
    new RegExp('()(' + "\u8857|\u8def|\u53f7\u697c|\u697c|\u533a|\u65c1\u8fb9|\u5bf9\u9762|\u540e\u9762|\u5730\u5740|\u9644\u8fd1|\u95e8\u724c" + ')', 'g')
  ];
  var RE_ENT = new RegExp(B + '(' + "faze?m?\\s+entregas?|faz\\s+entregas?|entregam|entrega[sm]?\\s+(em|para|ao|a|na|no|ate|domicili)|tem\\s+entregas?|ha\\s+entregas?|como\\s+(e\\s+que\\s+)?(vou|vai|posso|devo|se)?\\s*(receber|recebo|chega|chegar)|como\\s+(e|fica|funciona)\\s+(a|o)\\s+(entrega|envio|transporte)|(enviam|mandam|envia|manda)\\s+(para|ate|pra)|quanto\\s+(custa|e|fica)\\s+(a|o)\\s+(entrega|envio|transporte|frete)|(entrega|envio|frete)\\s+(ao|a)\\s+domicilio|delivery|deliver|shipping\\s+to|ship\\s+to" + ')' + F);
  var MSG = "Não pode partilhar bairros, ruas, lugares nem pontos de referência. A BBabilônia trata da busca e da entrega.", ENTREGA = "🚚 As entregas são feitas pela BBabilônia, não pelo vendedor. A BBabilônia trata de todo o processo, com uma taxa adicional que depende do tamanho e do tipo de produto.";
  function partes(t) {
    var o = String(t || ''), x = norm(o), out = [];
    if (x.length !== o.length) o = x;
    for (var i = 0; i < RE.length; i++) {
      var r = RE[i], m; r.lastIndex = 0;
      while ((m = r.exec(x))) { var ini = m.index + m[1].length; out.push(o.substr(ini, m[0].length - m[1].length)); if (!m[0].length) r.lastIndex++; }
    }
    return out;
  }
  window.BBLugares = {
    MSG: MSG, ENTREGA: ENTREGA,
    /* {ok:false, motivo, partes} se o texto tem bairro, rua, lugar ou ponto de referência */
    verificar: function (t) { var p = partes(t); return p.length ? { ok: false, motivo: MSG, partes: p } : { ok: true, partes: [] }; },
    /* true se o texto pergunta pela entrega */
    entrega: function (t) { return RE_ENT.test(norm(t)); }
  };
})();
