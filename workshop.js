(function(){
  var WEBHOOK_URL = "https://services.leadconnectorhq.com/hooks/FmpUEamfD83qBSyayaq9/webhook-trigger/f59372c1-ba3a-4db8-8631-16eafec98d03";
  var SHEET_URL = "https://script.google.com/macros/s/AKfycbzMA1ciT486HBIGRiTRm7Um-zPAo14ohantBNqHVkLLGJc87y4FK7Nn6z6ewqhPnPvxdQ/exec";

  function maskPhone(v){
    v = v.replace(/\D/g, "").slice(0, 11);
    if(v.length > 6) return "(" + v.slice(0, 2) + ") " + v.slice(2, 7) + "-" + v.slice(7);
    if(v.length > 2) return "(" + v.slice(0, 2) + ") " + v.slice(2);
    if(v.length > 0) return "(" + v;
    return v;
  }

  document.addEventListener("DOMContentLoaded", function(){
    var form = document.getElementById("lp-form");
    if(!form) return;
    var whatsInput = document.getElementById("f-whats");
    var ddiInput = document.getElementById("f-ddi");
    if(whatsInput){
      whatsInput.addEventListener("input", function(){
        this.value = ddiInput.value === "55" ? maskPhone(this.value) : this.value.replace(/\D/g, "");
      });
    }

    ddiInput.addEventListener("change", function(){
      whatsInput.dispatchEvent(new Event("input"));
    });

    var inscricaoId;
    form.addEventListener("submit", async function(e){
      e.preventDefault();

      var nomeInput = document.getElementById("f-nome");
      var nome = nomeInput.value.trim();
      var whatsDigits = whatsInput ? whatsInput.value.replace(/\D/g, "") : "";
      var ddiDigits = ddiInput ? ddiInput.value.replace(/\D/g, "") : "55";
      // Numero brasileiro segue exatamente como antes, sem o
      // codigo do pais no payload, pra nao mudar o que ja chega certo no
      // GHL e na planilha. So inclui o DDI quando alguem troca pra um
      // numero de fora, ai sim precisa vir explicito.
      var whats = ddiDigits === "55" ? whatsDigits : (ddiDigits + whatsDigits);
      var categoriaEls = form.querySelectorAll('input[name="categoria"]:checked');
      var categorias = Array.prototype.map.call(categoriaEls, function(el){ return el.value; });

      var ok = true;
      var nomeOk = !!nome;
      nomeInput.classList.toggle("err", !nomeOk);
      document.getElementById("err-nome").classList.toggle("show", !nomeOk);
      if(!nomeOk) ok = false;

      var whatsOk = whatsDigits.length >= 8;
      if(ddiDigits === "55") whatsOk = whatsDigits.length >= 10;
      if(ddiDigits === "351") whatsOk = whatsDigits.length === 9;
      whatsInput.classList.toggle("err", !whatsOk);
      document.getElementById("err-whats").classList.toggle("show", !whatsOk);
      if(!whatsOk) ok = false;

      document.getElementById("err-categoria").classList.toggle("show", !categorias.length);
      if(!categorias.length) ok = false;

      if(!ok) return;

      var btn = document.getElementById("btn-submit");
      btn.disabled = true;
      btn.textContent = "Enviando...";

      var categoriaTags = categorias.map(function(c){ return c.replace(/_/g, "-"); });
      var payload = {
        inscricao_id: inscricaoId || (inscricaoId = crypto.randomUUID()),
        nome: nome,
        whatsapp: whats,
        categoria: categorias.join(","),
        tags: ["anuncio", "workshop-planejamento-previdenciario"].concat(categoriaTags),
        origem: "LP Workshop Planejamento Previdenciário",
        workshop_data: "2026-12-01",
        workshop_horario: "19:00"
      };

      var erroEnvio = document.getElementById("err-submit");
      erroEnvio.classList.remove("show");
      try {
        var planilha = fetch(SHEET_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(15000)
        });

        if(WEBHOOK_URL){
          fetch(WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
            keepalive: true
          }).catch(function(){
            console.warn("O CRM não respondeu ao envio da inscrição.");
          });
        }

        await planilha;
        window.location.href = "./obrigado/";
      } catch(err){
        erroEnvio.classList.add("show");
        btn.disabled = false;
        btn.textContent = "Quero garantir minha vaga gratuita";
      }
    });
  });
})();
