/**
 * 洺葳環保有限公司 - 全站共用原生 JavaScript (script.js)
 * 模組：
 *   1. initMobileNav   - 手機版漢堡選單控制
 *   2. initFloatingCta - 全站浮動 LINE／撥號快捷列管理
 *   3. initQuoteForm   - contact.html 表單驗證與一鍵複製轉跳 LINE
 */

'use strict';

/* TODO: 上線前替換為實際聯絡電話與官方 LINE 帳號連結 */
const SITE_CONFIG = {
  companyName: '洺葳環保有限公司',
  lineUrl: 'https://line.me/ti/p/@mingwei-eco',
  phoneDisplay: '0800-000-000',
  phoneTel: 'tel:0800000000'
};

/**
 * 1. 手機版漢堡選單控制模組
 */
function initMobileNav() {
  const toggleBtn = document.querySelector('.nav-toggle');
  const navMenu = document.getElementById('primaryNav');

  if (!toggleBtn || !navMenu) {
    return;
  }

  const closeMenu = (restoreFocus = false) => {
    navMenu.classList.remove('is-open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-label', '開啟導覽選單');
    if (restoreFocus) {
      toggleBtn.focus();
    }
  };

  const openMenu = () => {
    navMenu.classList.add('is-open');
    toggleBtn.setAttribute('aria-expanded', 'true');
    toggleBtn.setAttribute('aria-label', '關閉導覽選單');
  };

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    if (isExpanded) {
      closeMenu(false);
    } else {
      openMenu();
    }
  });

  // 點擊導覽連結後自動收合
  const navLinks = navMenu.querySelectorAll('a');
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      closeMenu(false);
    });
  });

  // 按下 Escape 鍵自動收合選單
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
      closeMenu(true);
    }
  });

  // 點擊選單外部自動收合
  document.addEventListener('click', (event) => {
    if (!navMenu.classList.contains('is-open')) {
      return;
    }
    const clickedInside = navMenu.contains(event.target) || toggleBtn.contains(event.target);
    if (!clickedInside) {
      closeMenu(false);
    }
  });
}

/**
 * 2. 全站浮動 LINE／撥號快捷列與聯絡連結同步模組
 */
function initFloatingCta() {
  const lineLinks = document.querySelectorAll('[data-line-link]');
  const phoneLinks = document.querySelectorAll('[data-phone-link]');
  const floatingBar = document.querySelector('.floating-cta');

  lineLinks.forEach((link) => {
    link.setAttribute('href', SITE_CONFIG.lineUrl);
    if (!link.getAttribute('aria-label')) {
      link.setAttribute('aria-label', '加入 LINE 官方帳號拍照快速估價（另開新視窗）');
    }
  });

  phoneLinks.forEach((link) => {
    link.setAttribute('href', SITE_CONFIG.phoneTel);
    if (link.hasAttribute('data-phone-text')) {
      link.textContent = SITE_CONFIG.phoneDisplay;
    }
    if (!link.getAttribute('aria-label')) {
      link.setAttribute('aria-label', `撥打服務專線 ${SITE_CONFIG.phoneDisplay}`);
    }
  });

  if (floatingBar) {
    floatingBar.setAttribute('aria-label', '全站快速聯絡捷徑');
  }
}

/**
 * 將文字複製到剪貼簿（含 file:// 離線環境降級方案）
 */
async function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_err) {
      // 若瀏覽器權限阻擋則自動執行降級複製方案
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);

  let copied = false;
  try {
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    copied = document.execCommand('copy');
  } catch (_err) {
    copied = false;
  } finally {
    document.body.removeChild(textarea);
  }

  return copied;
}

/**
 * 3. contact.html 表單驗證與一鍵複製轉跳 LINE 模組
 */
function initQuoteForm() {
  const form = document.getElementById('quoteForm');
  if (!form) {
    return;
  }

  const resultBox = document.getElementById('quoteResult');
  const summaryPre = document.getElementById('quoteSummaryText');
  const copyAndLineBtn = document.getElementById('copyAndLineBtn');
  const copyStatus = document.getElementById('copyStatus');

  const setFieldError = (fieldEl, errorId, message) => {
    const errorEl = document.getElementById(errorId);
    if (message) {
      fieldEl.setAttribute('aria-invalid', 'true');
      if (errorEl) {
        errorEl.textContent = message;
      }
    } else {
      fieldEl.removeAttribute('aria-invalid');
      if (errorEl) {
        errorEl.textContent = '';
      }
    }
  };

  const validatePhone = (rawValue) => {
    const cleaned = rawValue.replace(/[\s()-]/g, '');
    if (!/^\d+$/.test(cleaned)) {
      return false;
    }
    // 台灣手機 09xxxxxxxx (10 碼) 或市話 0x-xxxxxxx(x) (8~10 碼)
    return /^0\d{7,9}$/.test(cleaned);
  };

  let latestSummary = '';

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const contactName = document.getElementById('contactName');
    const contactPhone = document.getElementById('contactPhone');
    const companyName = document.getElementById('companyName');
    const taxId = document.getElementById('taxId');
    const clientType = document.getElementById('clientType');
    const serviceCity = document.getElementById('serviceCity');
    const wasteFieldset = document.getElementById('wasteItemsGroup');
    const wasteCheckboxes = form.querySelectorAll('input[name="wasteItems"]');
    const frequency = document.getElementById('frequency');
    const contactTime = document.getElementById('contactTime');
    const siteNotes = document.getElementById('siteNotes');

    let firstInvalidTarget = null;

    const recordInvalid = (el) => {
      if (!firstInvalidTarget) {
        firstInvalidTarget = el;
      }
    };

    // 1. 聯絡人姓名
    const nameVal = contactName.value.trim();
    if (!nameVal) {
      setFieldError(contactName, 'contactNameError', '請輸入聯絡人姓名。');
      recordInvalid(contactName);
    } else {
      setFieldError(contactName, 'contactNameError', '');
    }

    // 2. 聯絡電話
    const phoneVal = contactPhone.value.trim();
    if (!phoneVal) {
      setFieldError(contactPhone, 'contactPhoneError', '請輸入聯絡電話。');
      recordInvalid(contactPhone);
    } else if (!validatePhone(phoneVal)) {
      setFieldError(contactPhone, 'contactPhoneError', '電話格式不正確，請輸入台灣手機（如 0912-345678）或市話（如 02-12345678）。');
      recordInvalid(contactPhone);
    } else {
      setFieldError(contactPhone, 'contactPhoneError', '');
    }

    // 3. 公司或社區名稱
    const companyVal = companyName.value.trim();
    if (!companyVal) {
      setFieldError(companyName, 'companyNameError', '請輸入公司或社區名稱。');
      recordInvalid(companyName);
    } else {
      setFieldError(companyName, 'companyNameError', '');
    }

    // 4. 統一編號（選填；若填寫須為 8 碼純數字）
    const taxVal = taxId.value.trim();
    if (taxVal && !/^\d{8}$/.test(taxVal)) {
      setFieldError(taxId, 'taxIdError', '統一編號須為 8 碼純數字（若不需開立統編可留空）。');
      recordInvalid(taxId);
    } else {
      setFieldError(taxId, 'taxIdError', '');
    }

    // 5. 客戶類型
    const clientTypeVal = clientType.value.trim();
    if (!clientTypeVal) {
      setFieldError(clientType, 'clientTypeError', '請選擇客戶類型。');
      recordInvalid(clientType);
    } else {
      setFieldError(clientType, 'clientTypeError', '');
    }

    // 6. 清運所在縣市
    const cityVal = serviceCity.value.trim();
    if (!cityVal) {
      setFieldError(serviceCity, 'serviceCityError', '請選擇清運所在縣市。');
      recordInvalid(serviceCity);
    } else {
      setFieldError(serviceCity, 'serviceCityError', '');
    }

    // 7. 廢棄物項目（至少勾選 1 項）
    const selectedWastes = Array.from(wasteCheckboxes)
      .filter((box) => box.checked)
      .map((box) => box.value);

    if (selectedWastes.length === 0) {
      setFieldError(wasteFieldset, 'wasteItemsError', '請至少勾選一項廢棄物項目。');
      recordInvalid(wasteCheckboxes[0]);
    } else {
      setFieldError(wasteFieldset, 'wasteItemsError', '');
    }

    // 8. 預計清運頻率
    const freqVal = frequency.value.trim();
    if (!freqVal) {
      setFieldError(frequency, 'frequencyError', '請選擇預計清運頻率。');
      recordInvalid(frequency);
    } else {
      setFieldError(frequency, 'frequencyError', '');
    }

    // 9. 可聯繫時段
    const timeVal = contactTime.value.trim();
    if (!timeVal) {
      setFieldError(contactTime, 'contactTimeError', '請選擇可聯繫時段。');
      recordInvalid(contactTime);
    } else {
      setFieldError(contactTime, 'contactTimeError', '');
    }

    if (firstInvalidTarget) {
      if (resultBox) {
        resultBox.hidden = true;
      }
      firstInvalidTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstInvalidTarget.focus({ preventScroll: true });
      return;
    }

    const notesVal = siteNotes.value.trim() || '（無補充備註）';

    latestSummary = [
      '【洺葳環保有限公司｜場勘／正式報價預約單】',
      `聯絡人姓名：${nameVal}`,
      `聯絡電話：${phoneVal}`,
      `公司／社區名稱：${companyVal}`,
      `統一編號：${taxVal || '暫不填寫'}`,
      `客戶類型：${clientTypeVal}`,
      `清運所在縣市：${cityVal}`,
      `廢棄物項目：${selectedWastes.join('、')}`,
      `預計清運頻率：${freqVal}`,
      `可聯繫時段：${timeVal}`,
      `現場狀況與備註：${notesVal}`
    ].join('\n');

    if (summaryPre && resultBox) {
      summaryPre.textContent = latestSummary;
      resultBox.hidden = false;
      if (copyStatus) {
        copyStatus.textContent = '';
      }
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  if (copyAndLineBtn) {
    copyAndLineBtn.addEventListener('click', async () => {
      if (!latestSummary) {
        return;
      }

      const copied = await copyTextToClipboard(latestSummary);
      if (copyStatus) {
        copyStatus.textContent = copied
          ? '已複製需求摘要！正在為您開啟 LINE 對話視窗，請直接貼上並傳送現場照片。'
          : '請手動選取上方摘要文字複製，正在為您開啟 LINE 對話視窗...';
      }

      window.open(SITE_CONFIG.lineUrl, '_blank', 'noopener,noreferrer');
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initFloatingCta();
  initQuoteForm();
});
