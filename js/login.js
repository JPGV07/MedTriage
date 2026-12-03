document.addEventListener('DOMContentLoaded', () => {
  const btnPaciente = document.getElementById("btn-paciente");
  const btnProfissional = document.getElementById("btn-profissional");
  const labelId = document.getElementById("label-id");
  const inputId = document.getElementById("input-id");
  const inputSenha = document.getElementById("senha");
  const loginForm = document.getElementById("login-form");
  const firstTimeBox = document.querySelector(".first-time-box");

  const firstTimeText = firstTimeBox ? firstTimeBox.querySelector("p") : null;
  const firstTimeLink = firstTimeBox ? firstTimeBox.querySelector("a") : null;

  let perfilAtivo = "paciente";

  if (btnPaciente && btnProfissional) {
    btnPaciente.addEventListener("click", () => {
      perfilAtivo = "paciente";
      document.body.classList.remove("theme-professional");
      btnPaciente.classList.add("active");
      btnProfissional.classList.remove("active");

      labelId.textContent = "CPF";
      inputId.placeholder = "000.000.000-00";
      inputId.value = "";
      inputId.maxLength = 14;

      if (firstTimeBox) {
        firstTimeBox.style.display = "block";
        if (firstTimeText) firstTimeText.textContent = "Primeira vez aqui?";
        if (firstTimeLink) {
          firstTimeLink.textContent = "Criar meu acesso";
          firstTimeLink.href = "cadastro.html";
        }
      }
    });

    btnProfissional.addEventListener("click", () => {
      perfilAtivo = "profissional";
      document.body.classList.add("theme-professional");
      btnProfissional.classList.add("active");
      btnPaciente.classList.remove("active");

      labelId.textContent = "CRM";
      inputId.placeholder = "Ex: PB12345 ou CRM-PB 12345";
      inputId.value = "";
      inputId.maxLength = 20;

      if (firstTimeBox) {
        firstTimeBox.style.display = "block";
        if (firstTimeText) firstTimeText.textContent = "Primeira vez aqui?";
        if (firstTimeLink) {
          firstTimeLink.textContent = "Cadastrar como médico";
          firstTimeLink.href = "cadastro_medico.html";
        }
      }
    });

    inputId.addEventListener("input", function (e) {
      if (perfilAtivo === "profissional") {
        // Permite letras, números, hífen e espaço — o normalizador cuida do resto.
        e.target.value = e.target.value.replace(/[^a-zA-Z0-9\- ]/g, "").toUpperCase();
        return;
      }

      // Máscara de CPF (comportamento original preservado)
      let valor = e.target.value.replace(/\D/g, '');
      if (valor.length > 11) valor = valor.slice(0, 11);

      valor = valor
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');

      e.target.value = valor;
    });
  }

  // 3. Envio do Login para a API
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const documentValue = inputId ? inputId.value.trim() : "";
      const senhaVal = inputSenha ? inputSenha.value : "";

      if (!documentValue || !senhaVal) {
        alert("Por favor, preencha todos os campos.");
        return;
      }

      let documentParaEnvio = documentValue;
      let crmNormalizado = null;

      if (perfilAtivo === 'profissional') {
        crmNormalizado = normalizarCRM(documentValue);

        if (!/^CRM-[A-Z]{2}\s+\d+$/.test(crmNormalizado)) {
          alert("CRM inválido. Use o formato UF + número. Ex: PB12345 ou CRM-PB 12345.");
          return;
        }

        documentParaEnvio = crmNormalizado;
      }

      const dadosLogin = {
        document: documentParaEnvio,
        senha: senhaVal
      };

      try {
        const resposta = await fetch('https://triagemapi-production.up.railway.app/register/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(dadosLogin)
        });

        if (resposta.ok) {
          const resultado = await resposta.json();
          localStorage.setItem('token', resultado.token);

          if (perfilAtivo === 'profissional') {
            // Login por CRM: guardamos o CRM completo e limpamos dados de paciente.
            localStorage.setItem('crmMedico', crmNormalizado);

            // Se o backend devolver a matrícula (recomendado), guardamos para o perfil.
            if (resultado.matricula) {
              localStorage.setItem('matriculaMedico', String(resultado.matricula));
            } else {
              localStorage.removeItem('matriculaMedico');
            }

            localStorage.removeItem('userCpf');
            localStorage.removeItem('userId');
            localStorage.removeItem('userIdTipo');
            localStorage.removeItem('userIdCpf');
          } else {
            const cpfAtual = documentValue.replace(/\D/g, '');
            const idSalvo = Number(localStorage.getItem('userId'));
            const mesmoPaciente = Number.isInteger(idSalvo) && idSalvo > 0 && (
              (localStorage.getItem('userIdTipo') === 'paciente'
                && localStorage.getItem('userIdCpf') === cpfAtual)
              || (!localStorage.getItem('userIdTipo')
                && (localStorage.getItem('userCpf') || '').replace(/\D/g, '') === cpfAtual)
            );
            localStorage.setItem('userCpf', documentValue);
            localStorage.removeItem('matriculaMedico');
            localStorage.removeItem('crmMedico');

            // Não confundir o ID genérico do usuário com o ID da entidade paciente.
            if (mesmoPaciente && !localStorage.getItem('userIdTipo')) {
              localStorage.setItem('userIdTipo', 'paciente');
              localStorage.setItem('userIdCpf', cpfAtual);
            } else if (!mesmoPaciente) {
              localStorage.removeItem('userId');
              localStorage.removeItem('userIdTipo');
              localStorage.removeItem('userIdCpf');
            }
            const pacienteId = resultado.pacienteId || resultado.idPaciente || resultado.patientId;
            if (pacienteId && Number.isInteger(Number(pacienteId)) && Number(pacienteId) > 0) {
              localStorage.setItem('userId', String(pacienteId));
              localStorage.setItem('userIdTipo', 'paciente');
              localStorage.setItem('userIdCpf', cpfAtual);
            }
          }

          alert('Login realizado com sucesso!');
          window.location.href = perfilAtivo === 'profissional'
            ? 'tela_medico/medico.html'
            : 'paciente.html';
        } else {
          alert('Credenciais inválidas. Verifique seu CPF/CRM e senha.');
        }

      } catch (erro) {
        console.error('Erro de conexão:', erro);
        alert('Não foi possível conectar ao servidor.');
      }
    });
  }
});

// Normaliza o CRM digitado para o formato "CRM-UF NÚMERO"
function normalizarCRM(valor) {
  const limpo = valor.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

  // UF + número (PB12345, CRMPB12345)
  let m = limpo.match(/([A-Z]{2})(\d+)/);
  if (m) return `CRM-${m[1]} ${m[2]}`;

  // Número + UF (12345PB)
  m = limpo.match(/(\d+)([A-Z]{2})/);
  if (m) return `CRM-${m[2]} ${m[1]}`;

  return valor.trim().toUpperCase();
}

// 4. Funcionalidade do botão de alternar visualização da senha (o "olho")
const botoesToggleSenha = document.querySelectorAll('.toggle-password');

botoesToggleSenha.forEach(button => {
  button.addEventListener('click', () => {
    const inputWrapper = button.closest('.input-wrapper');
    const input = inputWrapper ? inputWrapper.querySelector('input') : null;

    if (input) {
      const tipoAtual = input.getAttribute('type');
      input.setAttribute('type', tipoAtual === 'password' ? 'text' : 'password');
    }
  });
});
