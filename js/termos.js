
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('form[data-termos]').forEach(setupFormTermos);
});

function setupFormTermos(form) {
  if (form.querySelector('[data-termos-wrapper]')) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  if (!submitBtn) return;

  const wrapper = document.createElement('div');
  wrapper.setAttribute('data-termos-wrapper', '');
  wrapper.className = 'checkbox-group';
  wrapper.style.marginTop = '20px';
  wrapper.innerHTML = `
    <input type="checkbox" id="aceite-termos" required>
    <label for="aceite-termos">
      Li e aceito os
      <a href="#" id="abrir-termos"
         style="color:var(--primary); font-weight:600; text-decoration:underline;">
        Termos de Uso e Política de Privacidade
      </a>
    </label>
  `;
  submitBtn.parentNode.insertBefore(wrapper, submitBtn);

  const checkbox = wrapper.querySelector('#aceite-termos');
  const link = wrapper.querySelector('#abrir-termos');

  // Marca como "não aceito" no começo. O link abre o modal;
  // ao aceitar, o checkbox é automaticamente marcado.
  checkbox.checked = false;

  link.addEventListener('click', (e) => {
    e.preventDefault();
    abrirModalTermos(() => {
      checkbox.checked = true;
    });
  });
}

function abrirModalTermos(onAceitar) {
  // Evita duplicar
  if (document.getElementById('mt-modal-termos')) return;

  const overlay = document.createElement('div');
  overlay.id = 'mt-modal-termos';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.style.cssText = `
    position: fixed; inset: 0;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center;
    z-index: 9999; padding: 20px; box-sizing: border-box;
  `;

  overlay.innerHTML = `
    <div style="background:white; border-radius:14px; max-width:640px;
                width:100%; max-height:85vh; display:flex;
                flex-direction:column;
                box-shadow:0 25px 50px rgba(0,0,0,.25);">

      <div style="padding:20px 24px; border-bottom:1px solid #E2E8F0;">
        <h2 style="margin:0; font-size:18px; color:#1E293B;">
          Termos de Uso e Privacidade
        </h2>
      </div>

      <div id="mt-termos-scroll"
           style="padding:20px 24px; overflow-y:auto;
                  font-size:14px; line-height:1.7;
                  color:#334155; flex:1;">
        <p><strong>1.</strong> O MedTriage é uma plataforma de agendamento e gestão de consultas médicas.</p>
        <p><strong>2.</strong> Coletamos apenas dados necessários para o serviço: nome, CPF, e-mail, telefone, endereço.</p>
        <p><strong>3.</strong> Seus dados não são vendidos nem compartilhados com terceiros para fins comerciais.</p>
        <p><strong>4.</strong> Dados clínicos e laudos são acessíveis apenas ao paciente e ao médico responsável.</p>
        <p><strong>5.</strong> Você pode acessar, corrigir, exportar ou solicitar exclusão dos seus dados a qualquer momento (LGPD).</p>
        <p><strong>6.</strong> Senhas são armazenadas com hash BCrypt. Comunicação usa HTTPS.</p>
        <p><strong>7.</strong> Encarregado de Proteção de Dados: <em>[e-mail do DPO]</em>.</p>
        <p><strong>8.</strong> Estes termos podem ser atualizados; notificaremos alterações relevantes.</p>
        <p><strong>9.</strong> Foro de eleição: Comarca de João Pessoa/PB.</p>
        <p style="color:#94A3B8; font-size:12px; margin-top:24px;">
          ↓ Role até o final para habilitar o aceite ↓
        </p>
        <div style="height:1px;"></div>
      </div>

      <div style="padding:16px 24px; border-top:1px solid #E2E8F0;
                  display:flex; gap:12px; justify-content:flex-end;
                  flex-wrap:wrap;">
        <button type="button" id="mt-termos-cancelar"
                style="padding:10px 18px; border:1px solid #CBD5E1;
                       border-radius:8px; background:white;
                       cursor:pointer; font-size:14px;">
          Cancelar
        </button>
        <button type="button" id="mt-termos-aceitar" disabled
                style="padding:10px 18px; border:none;
                       border-radius:8px; background:#005A8D;
                       color:white; font-weight:600; font-size:14px;
                       cursor:not-allowed; opacity:.5;">
          Aceitar e continuar
        </button>
      </div>

    </div>
  `;

  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  const scrollBox = overlay.querySelector('#mt-termos-scroll');
  const btnAceitar = overlay.querySelector('#mt-termos-aceitar');
  const btnCancelar = overlay.querySelector('#mt-termos-cancelar');

  // Habilita "Aceitar" só após rolar até o final
  scrollBox.addEventListener('scroll', () => {
    const fim = scrollBox.scrollHeight - scrollBox.scrollTop - scrollBox.clientHeight < 8;
    if (fim && btnAceitar.disabled) {
      btnAceitar.disabled = false;
      btnAceitar.style.cursor = 'pointer';
      btnAceitar.style.opacity = '1';
    }
  });

  // Fecha com ESC
  const fecharComEsc = (e) => {
    if (e.key === 'Escape') fechar();
  };
  document.addEventListener('keydown', fecharComEsc);

  function fechar() {
    document.removeEventListener('keydown', fecharComEsc);
    overlay.remove();
    document.body.style.overflow = '';
  }

  btnCancelar.addEventListener('click', fechar);
  btnAceitar.addEventListener('click', () => {
    onAceitar?.();
    fechar();
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) fechar();
  });
}