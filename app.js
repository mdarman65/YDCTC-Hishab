// যুব উন্নয়ন কম্পিউটার প্রশিক্ষণ কেন্দ্র (লোহাগাড়া শাখা) — সম্পূর্ণ জাভাস্ক্রিপ্ট ফাইল
const SUPABASE_URL = "https://roglllyvovltcfrjgsro.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_GBoIrwpxuGogDYnqwifTwQ_IA8yl16P";
const sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ভবিষ্যতে দ্রুত আপডেট ও কাস্টমাইজ করার জন্য অপশনস
const PORTAL_OPTIONS = {
  defaultBatchName: "অনলাইন ব্যাচ-২",
  phoneNumber: "01952-514904",
  branchName: "যুব উন্নয়ন কম্পিউটার প্রশিক্ষণ কেন্দ্র, লোহাগাড়া শাখা"
};

let _latestRows = { incRows: [], slsRows: [], expRows: [], trRows: [], profRows: [] };

window.onload = function () {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const todayIso = `${yyyy}-${mm}-${dd}`;

  document.getElementById("global-month").value = `${yyyy}-${mm}`;
  document.getElementById("daily-date").value = todayIso;
  document.getElementById("e-date").value = todayIso;
  document.getElementById("d-date").value = todayIso;

  addBatchAttendanceRow(PORTAL_OPTIONS.defaultBatchName, "হ্যাঁ", "");
  fetchPortalData();
};

function toggleBadge(show) {
  const badge = document.getElementById("sync-badge");
  if (badge) badge.style.display = show ? "block" : "none";
}

function switchView(id, btn) {
  document.querySelectorAll(".tab-pane").forEach((s) => s.classList.remove("active"));
  document.querySelectorAll(".nav-item-3d").forEach((b) => b.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if (btn) btn.classList.add("active");
  if (id === "pane-daily") {
    loadDailyReport();
  }
}

function switchEntryHistoryTab(tab) {
  const isIncome = tab === "income";
  document.getElementById("hist-btn-income")?.classList.toggle("active", isIncome);
  document.getElementById("hist-btn-expense")?.classList.toggle("active", !isIncome);
  const incWrap = document.getElementById("entry-hist-income-wrap");
  const expWrap = document.getElementById("entry-hist-expense-wrap");
  if (incWrap) incWrap.style.display = isIncome ? "block" : "none";
  if (expWrap) expWrap.style.display = isIncome ? "none" : "block";
}

function renderEntryHistoryTables(incRows, slsRows, expRows) {
  const incBody = document.getElementById("entry-income-history-body");
  const expBody = document.getElementById("entry-expense-history-body");

  if (incBody) {
    const combinedIncome = [];
    (incRows || []).forEach((r) => {
      combinedIncome.push({
        date: String(r.tx_datetime || "").slice(0, 16),
        id: String(r.form_no_id || "-"),
        name: String(r.student_name || ""),
        mode: String(r.pay_mode || "নগদ ক্যাশ"),
        amount: Number(r.total_paid_now || 0)
      });
    });
    (slsRows || []).forEach((s) => {
      combinedIncome.push({
        date: String(s.tx_datetime || "").slice(0, 16),
        id: String(s.voucher_no || "SLS"),
        name: `${s.party_name || ""} (${s.item_service_desc || ""})`,
        mode: String(s.pay_mode || "নগদ ক্যাশ"),
        amount: Number(s.amount || 0)
      });
    });
    combinedIncome.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    incBody.innerHTML =
      combinedIncome.length === 0
        ? '<tr><td colspan="5">কোনো আয় হিস্ট্রি পাওয়া যায়নি</td></tr>'
        : combinedIncome
            .slice(0, 8)
            .map(
              (item) =>
                `<tr><td>${item.date}</td><td><strong>${item.id}</strong></td><td>${item.name}</td><td>${item.mode}</td><td style="color:#059669; font-weight:800;">+${item.amount} ৳</td></tr>`
            )
            .join("");
  }

  if (expBody) {
    const sortedExp = [...(expRows || [])].sort((a, b) => String(b.tx_date || "").localeCompare(String(a.tx_date || "")));
    expBody.innerHTML =
      sortedExp.length === 0
        ? '<tr><td colspan="4">কোনো ব্যয় হিস্ট্রি পাওয়া যায়নি</td></tr>'
        : sortedExp
            .slice(0, 8)
            .map(
              (e) =>
                `<tr><td>${String(e.tx_date || "").slice(0, 10)}</td><td><span class="vch-tag">${e.voucher_no || "VCH"}</span></td><td>${e.expense_sector || ""}</td><td style="color:#dc2626; font-weight:800;">-${Number(e.amount || 0)} ৳</td></tr>`
            )
            .join("");
  }
}

function openEntryModal(type) {
  const modal = document.getElementById("entry-modal");
  const titleEl = document.getElementById("entry-modal-title");
  document.getElementById("modal-box-income").style.display = type === "income" ? "block" : "none";
  document.getElementById("modal-box-expense").style.display = type === "expense" ? "block" : "none";
  document.getElementById("modal-box-deposit").style.display = type === "deposit" ? "block" : "none";

  if (type === "income") titleEl.innerText = "➕ আয় ও বিক্রয়/সার্ভিস এন্ট্রি পেজ";
  else if (type === "expense") titleEl.innerText = "➖ বিবিধ অফিস ব্যয় এন্ট্রি পেজ";
  else titleEl.innerText = "🏦 অফিস জমা ও ব্যাংক ট্রান্সফার পেজ";

  modal.style.display = "flex";
}

function closeEntryModal() {
  const modal = document.getElementById("entry-modal");
  if (modal) modal.style.display = "none";
}

function toggleCollapsible(boxId) {
  const box = document.getElementById(boxId);
  if (!box) return;
  box.classList.toggle("collapsed");
  const icon = document.getElementById(`${boxId}-icon`);
  if (icon) {
    icon.innerText = box.classList.contains("collapsed") ? "এক্সপান্ড করুন ▸" : "ক্লোজআপ করুন ▾";
  }
}

function setIncomeSubMode(mode) {
  const isSales = mode === "sales";
  document.getElementById("sub-btn-student").classList.toggle("active", !isSales);
  document.getElementById("sub-btn-sales").classList.toggle("active", isSales);
  document.getElementById("form-student-income").style.display = isSales ? "none" : "block";
  document.getElementById("form-sales-voucher").style.display = isSales ? "block" : "none";
}

function qs(v) {
  return String(v == null ? "" : v)
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/"/g, "&quot;")
    .replace(/\n/g, " ");
}

function toBnNum(n) {
  const bn = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(n).replace(/\d/g, (d) => bn[d]);
}

function formatBnDateLabel(isoDate) {
  if (!isoDate) return "";
  const monthsBn = [
    "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
    "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"
  ];
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const y = toBnNum(Number(parts[0]));
  const mName = monthsBn[Number(parts[1]) - 1] || parts[1];
  const d = toBnNum(Number(parts[2]));
  return `${d} ${mName} ${y}`;
}

function formatElapsedMonthDays(diffDays) {
  const days = Math.max(0, Math.floor(diffDays));
  if (days < 30) return `${toBnNum(days)} দিন`;
  const months = Math.floor(days / 30);
  const remDays = days % 30;
  return remDays === 0 ? `${toBnNum(months)} মাস` : `${toBnNum(months)} মাস ${toBnNum(remDays)} দিন`;
}

function waNum(m) {
  let d = String(m || "").replace(/\D/g, "");
  if (d.startsWith("880")) return d;
  if (d.startsWith("0")) return "88" + d;
  if (d.length === 10) return "880" + d;
  return d;
}

function waOpen(mobile, text) {
  if (!mobile) mobile = prompt("হোয়াটসঅ্যাপ নম্বর দিন (যেমন 01712345678):") || "";
  const n = waNum(mobile);
  if (n.length < 13) {
    alert("মোবাইল নম্বর সঠিক নয়।");
    return;
  }
  window.open("https://wa.me/" + n + "?text=" + encodeURIComponent(text), "_blank");
}

function addBatchAttendanceRow(name = "", classHeld = "হ্যাঁ", present = "") {
  const container = document.getElementById("batch-rows-container");
  const div = document.createElement("div");
  div.className = "batch-row-card";
  div.innerHTML = `
    <input type="text" class="b-name" value="${qs(name)}" placeholder="ব্যাচের নাম" oninput="syncBatchAutoCounts()">
    <select class="b-held" onchange="syncBatchAutoCounts()">
      <option value="হ্যাঁ" ${classHeld === "হ্যাঁ" ? "selected" : ""}>ক্লাস: হ্যাঁ</option>
      <option value="না" ${classHeld === "না" ? "selected" : ""}>ক্লাস: না</option>
    </select>
    <input type="number" class="b-present" min="0" value="${present}" placeholder="উপস্থিত" oninput="syncBatchAutoCounts()">
    <button type="button" class="btn-sm-3d no-print" style="background:#dc2626;" onclick="this.parentElement.remove(); syncBatchAutoCounts();">✕</button>
  `;
  container.appendChild(div);
  syncBatchAutoCounts();
}

function getBatchRowsData() {
  const rows = [];
  document.querySelectorAll("#batch-rows-container .batch-row-card").forEach((el) => {
    const bName = el.querySelector(".b-name").value.trim();
    const bHeld = el.querySelector(".b-held").value;
    const bPresent = Math.max(0, Math.round(Number(el.querySelector(".b-present").value || 0)));
    if (bName || bPresent > 0) {
      rows.push({ batch: bName || "ব্যাচ", classHeld: bHeld, present: bPresent });
    }
  });
  return rows;
}

function checkBatchBalance() {
  const rows = getBatchRowsData();
  const manualCount = Math.max(0, Math.round(Number(document.getElementById("d-batch-count").value || 0)));
  const alertEl = document.getElementById("batch-balance-alert");
  if (!alertEl) return;
  if (rows.length > 0 && manualCount !== rows.length) {
    alertEl.style.color = "#d97706";
    alertEl.innerText = `⚠️ ব্যাচ সারিতে ${toBnNum(rows.length)}টি ব্যাচ আছে—সংরক্ষণ করলে সংখ্যা ঠিক করে নেওয়া হবে।`;
  } else {
    alertEl.style.color = "#17803d";
    alertEl.innerText = `✓ ব্যাচ সংখ্যা ও উপস্থিতির তালিকা সামঞ্জস্যপূর্ণ (${toBnNum(rows.length)}টি ব্যাচ)`;
  }
}

function updateDailyHeaderStats() {
  const dayStatus = document.getElementById("d-day-status")?.value || "অন-ডে";
  const batchEnded = document.getElementById("d-batch-ended")?.value || "না";
  const runningStudents = Math.max(0, Math.round(Number(document.getElementById("d-running-students")?.value || 0)));
  const newAdm = Math.max(0, Math.round(Number(document.getElementById("d-new-adm")?.value || 0)));
  const batchNum = Math.max(0, Math.round(Number(document.getElementById("d-batch-count")?.value || 0)));
  const rows = getBatchRowsData();
  const totalPresent = rows.reduce((acc, r) => acc + Number(r.present || 0), 0);

  document.getElementById("d-stat-day").innerText = `${dayStatus} • ${toBnNum(batchNum)} ব্যাচ`;
  const endEl = document.getElementById("d-stat-batch-end");
  endEl.style.color = batchEnded === "হ্যাঁ" ? "#dc2626" : "#17803d";
  endEl.innerText = batchEnded === "হ্যাঁ" ? "ব্যাচ শেষ: হ্যাঁ (সমাপ্ত)" : "ব্যাচ শেষ: না (চলমান)";

  document.getElementById("d-stat-running").innerText = `রানিং ${toBnNum(runningStudents)} জন`;
  document.getElementById("d-stat-present").innerText = `আজ উপস্থিত: ${toBnNum(totalPresent)} জন`;
  document.getElementById("d-stat-adm").innerText = `নতুন ভর্তি: ${toBnNum(newAdm)} জন`;
}

function syncBatchAutoCounts() {
  const dayStatus = document.getElementById("d-day-status").value;
  const rows = getBatchRowsData();

  if (dayStatus === "অফ-ডে") {
    document.getElementById("d-classes-held").value = 0;
  } else if (rows.length > 0) {
    document.getElementById("d-batch-count").value = rows.length;
    document.getElementById("d-classes-held").value = rows.filter((r) => r.classHeld === "হ্যাঁ").length;
  }

  updateDailyHeaderStats();
  renderBatchSummaryTable(rows);
  checkBatchBalance();
}

function renderBatchSummaryTable(rows) {
  const tbody = document.getElementById("d-batch-summary-body");
  if (!tbody) return;
  if (!rows || rows.length === 0) {
    tbody.innerHTML = '<tr><td colspan="3">ব্যাচ উপস্থিতি যুক্ত করুন</td></tr>';
    return;
  }
  tbody.innerHTML = rows
    .map(
      (r) =>
        `<tr><td><strong>${r.batch}</strong></td><td>${r.classHeld}</td><td style="color:#0878b5; font-weight:700;">${toBnNum(r.present)} জন</td></tr>`
    )
    .join("");
}

function updateDailyCashFlowSummary(targetDate) {
  const { incRows, slsRows, expRows } = _latestRows;
  let totInc = 0, totExp = 0;

  incRows.forEach((r) => {
    if (String(r.tx_datetime || "").slice(0, 10) === targetDate) {
      totInc += Number(r.total_paid_now || 0);
    }
  });
  slsRows.forEach((s) => {
    if (String(s.tx_datetime || "").slice(0, 10) === targetDate) {
      totInc += Number(s.amount || 0);
    }
  });
  expRows.forEach((e) => {
    if (String(e.tx_date || "").slice(0, 10) === targetDate) {
      totExp += Number(e.amount || 0);
    }
  });

  const netBalance = totInc - totExp;

  document.getElementById("df-tot-inc").innerText = totInc.toLocaleString() + " ৳";
  document.getElementById("df-tot-exp").innerText = totExp.toLocaleString() + " ৳";
  document.getElementById("df-net-cash").innerText = netBalance.toLocaleString() + " ৳";

  document.getElementById("d-stat-inc").innerText = `আয় ${totInc.toLocaleString()} ৳`;
  document.getElementById("d-stat-exp").innerText = `ব্যয় ${totExp.toLocaleString()} ৳`;
  document.getElementById("d-stat-net").innerText = netBalance.toLocaleString() + " ৳";
}

async function loadDailyReport() {
  const targetDate = document.getElementById("daily-date").value || new Date().toISOString().slice(0, 10);
  document.getElementById("daily-active-label").innerText = `নির্বাচিত তারিখ: ${formatBnDateLabel(targetDate)}`;
  updateDailyCashFlowSummary(targetDate);

  toggleBadge(true);
  try {
    const { data } = await sbClient
      .from("daily_operations_log")
      .select("*")
      .eq("report_date", targetDate)
      .maybeSingle();

    document.getElementById("batch-rows-container").innerHTML = "";
    if (data) {
      const rawRemarks = String(data.remarks || "");
      const endMatch = rawRemarks.match(/\[BATCH_ENDED:(হ্যাঁ|না)\]/);
      const runMatch = rawRemarks.match(/\[RUNNING:(\d+)\]/);
      const cleanRemarks = rawRemarks
        .replace(/\s*\[BATCH_ENDED:(হ্যাঁ|না)\]/g, "")
        .replace(/\s*\[RUNNING:\d+\]/g, "")
        .replace(/\s*\[DAY_CLOSED\]/g, "")
        .trim();

      document.getElementById("d-day-status").value = data.day_status || "অন-ডে";
      document.getElementById("d-batch-ended").value = endMatch ? endMatch[1] : "না";
      document.getElementById("d-running-students").value = runMatch ? Number(runMatch[1]) : 0;
      document.getElementById("d-new-batch").value = data.new_batch_created || "না";
      document.getElementById("d-new-adm").value = Number(data.new_admissions || 0);
      document.getElementById("d-remarks").value = cleanRemarks;
      document.getElementById("d-day-closed").checked = rawRemarks.includes("[DAY_CLOSED]");

      let parsedBatches = [];
      try {
        parsedBatches = data.batch_details ? JSON.parse(data.batch_details) : [];
      } catch (_) {
        parsedBatches = [];
      }

      if (Array.isArray(parsedBatches) && parsedBatches.length > 0) {
        parsedBatches.forEach((b) => addBatchAttendanceRow(b.batch, b.classHeld, b.present));
        document.getElementById("d-batch-count").value = parsedBatches.length;
        document.getElementById("d-classes-held").value =
          (data.day_status || "অন-ডে") === "অফ-ডে"
            ? 0
            : parsedBatches.filter((b) => b.classHeld === "হ্যাঁ").length;
      } else {
        const bCount = Math.max(1, Number(data.total_batches || 1));
        for (let i = 1; i <= bCount; i++) {
          addBatchAttendanceRow(i === 1 ? PORTAL_OPTIONS.defaultBatchName : `ব্যাচ-${toBnNum(i)}`, "হ্যাঁ", i === 1 ? Number(data.total_present || 0) || "" : "");
        }
        document.getElementById("d-batch-count").value = bCount;
        document.getElementById("d-classes-held").value = Number(data.classes_held || 0);
      }

      syncBatchAutoCounts();
      document.getElementById("d-mindset-text").innerText =
        cleanRemarks || `নতুন ভর্তি: ${toBnNum(Number(data.new_admissions || 0))} জন | ব্যাচ শেষ: ${document.getElementById("d-batch-ended").value}।`;
    } else {
      document.getElementById("d-day-status").value = "অন-ডে";
      document.getElementById("d-batch-ended").value = "না";
      document.getElementById("d-running-students").value = 0;
      document.getElementById("d-new-batch").value = "না";
      document.getElementById("d-new-adm").value = 0;
      document.getElementById("d-remarks").value = "";
      document.getElementById("d-day-closed").checked = false;
      addBatchAttendanceRow(PORTAL_OPTIONS.defaultBatchName, "হ্যাঁ", "");
      document.getElementById("d-batch-count").value = 1;
      document.getElementById("d-classes-held").value = 1;
      syncBatchAutoCounts();
      document.getElementById("d-mindset-text").innerText =
        "আজকের রিপোর্ট সংরক্ষণ করলে সারসংক্ষেপ এখানে দেখাবে। শর্টকাট: Ctrl + 7 চাপলে PNG আসবে।";
    }
  } finally {
    toggleBadge(false);
  }
}

async function saveDailyReport(e) {
  e.preventDefault();
  toggleBadge(true);
  try {
    const reportDate = document.getElementById("daily-date").value || new Date().toISOString().slice(0, 10);
    const dayStatus = document.getElementById("d-day-status").value;
    const batchEnded = document.getElementById("d-batch-ended").value;
    const runningStudents = Math.max(0, Math.round(Number(document.getElementById("d-running-students").value || 0)));
    const newBatchCreated = document.getElementById("d-new-batch").value;
    const batchRows = getBatchRowsData();
    const totalBatches = batchRows.length > 0 ? batchRows.length : Math.max(0, Math.round(Number(document.getElementById("d-batch-count").value || 0)));
    const classesHeld =
      dayStatus === "অফ-ডে"
        ? 0
        : batchRows.length > 0
          ? batchRows.filter((r) => r.classHeld === "হ্যাঁ").length
          : Math.max(0, Math.round(Number(document.getElementById("d-classes-held").value || 0)));
    const newAdmissions = Math.max(0, Math.round(Number(document.getElementById("d-new-adm").value || 0)));
    const totalPresent = batchRows.reduce((acc, r) => acc + Number(r.present || 0), 0);

    const baseRemarks = document.getElementById("d-remarks").value.trim();
    const isClosed = document.getElementById("d-day-closed").checked;
    const packedRemarks = [
      baseRemarks,
      `[RUNNING:${runningStudents}]`,
      `[BATCH_ENDED:${batchEnded}]`,
      isClosed ? "[DAY_CLOSED]" : ""
    ]
      .filter(Boolean)
      .join(" ");

    const { error } = await sbClient.from("daily_operations_log").upsert(
      [
        {
          report_date: reportDate,
          day_status: dayStatus,
          total_batches: totalBatches,
          classes_held: classesHeld,
          total_present: totalPresent,
          new_admissions: newAdmissions,
          new_batch_created: newBatchCreated,
          batch_details: JSON.stringify(batchRows),
          remarks: packedRemarks
        }
      ],
      { onConflict: "report_date" }
    );

    if (error) throw error;
    await loadDailyReport();
    alert("দৈনন্দিন রিপোর্ট সংরক্ষিত হয়েছে!");
  } catch (err) {
    alert("দৈনন্দিন রিপোর্ট সেভ করতে সমস্যা হয়েছে: " + err.message);
  } finally {
    toggleBadge(false);
  }
}

async function generateMonthEndReport() {
  const monthVal = document.getElementById("global-month").value || new Date().toISOString().slice(0, 7);
  toggleBadge(true);
  try {
    const { data, error } = await sbClient
      .from("daily_operations_log")
      .select("*")
      .order("report_date", { ascending: true });
    if (error) throw error;

    const monthLogs = (data || []).filter((r) => String(r.report_date || "").startsWith(monthVal));
    let onDays = 0, offDays = 0, sumPresent = 0, sumAdm = 0;

    monthLogs.forEach((r) => {
      if (r.day_status === "অফ-ডে") offDays += 1;
      else onDays += 1;
      sumPresent += Number(r.total_present || 0);
      sumAdm += Number(r.new_admissions || 0);
    });

    const netCashText = document.getElementById("s-cash")?.innerText || "0 ৳";
    document.getElementById("me-days").innerText = `${toBnNum(onDays)} অন / ${toBnNum(offDays)} অফ`;
    document.getElementById("me-present").innerText = `${toBnNum(sumPresent)} জন`;
    document.getElementById("me-adm").innerText = `${toBnNum(sumAdm)} জন`;
    document.getElementById("me-cash").innerText = netCashText;

    const tbody = document.getElementById("me-log-body");
    if (monthLogs.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7">নির্বাচিত মাসে কোনো দৈনন্দিন রিপোর্ট পাওয়া যায়নি</td></tr>';
      return;
    }
    tbody.innerHTML = monthLogs
      .map((r) => {
        const cleanNote = String(r.remarks || "-")
          .replace(/\s*\[BATCH_ENDED:(হ্যাঁ|না)\]/g, "")
          .replace(/\s*\[RUNNING:\d+\]/g, "")
          .replace(/\s*\[DAY_CLOSED\]/g, "")
          .trim() || "-";
        return `<tr><td>${r.report_date}</td><td>${r.day_status || "অন-ডে"}</td><td>${toBnNum(Number(r.total_batches || 0))}</td><td>${toBnNum(Number(r.classes_held || 0))}</td><td>${toBnNum(Number(r.total_present || 0))} জন</td><td>${toBnNum(Number(r.new_admissions || 0))}</td><td>${cleanNote}</td></tr>`;
      })
      .join("");
  } catch (err) {
    alert("মাসিক রিপোর্ট তৈরি করতে সমস্যা হয়েছে: " + err.message);
  } finally {
    toggleBadge(false);
  }
}

async function exportElementAsImage(elementId, fileBaseName) {
  const el = document.getElementById(elementId);
  if (!el || typeof html2canvas !== "function") {
    alert("PNG এক্সপোর্ট টুল লোড হয়নি।");
    return;
  }
  toggleBadge(true);
  try {
    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#eef3f7",
      ignoreElements: (node) => node.classList && node.classList.contains("no-print")
    });
    const link = document.createElement("a");
    link.download = `${fileBaseName}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  } finally {
    toggleBadge(false);
  }
}

function exportElementAsPDF(elementId, filename) {
  const el = document.getElementById(elementId);
  if (!el || typeof html2pdf !== "function") {
    window.print();
    return;
  }
  const hiddenNodes = [];
  el.querySelectorAll(".no-print").forEach((n) => {
    hiddenNodes.push({ n, prev: n.style.display });
    n.style.display = "none";
  });
  html2pdf()
    .set({
      margin: 0.25,
      filename: filename,
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "in", format: "a4", orientation: "portrait" }
    })
    .from(el)
    .save()
    .then(() => {
      hiddenNodes.forEach(({ n, prev }) => {
        n.style.display = prev;
      });
    });
}

function cleanPrintSection() {
  document.body.classList.add("clean-print-mode");
  window.print();
  setTimeout(() => {
    document.body.classList.remove("clean-print-mode");
  }, 300);
}

document.addEventListener("keydown", function (e) {
  if ((e.ctrlKey || e.metaKey) && e.key === "7") {
    e.preventDefault();
    if (document.getElementById("doc-modal")?.style.display === "flex") {
      exportElementAsImage("doc-paper-box", "YDCTC_Voucher_Slip");
    } else if (document.getElementById("pane-daily")?.classList.contains("active")) {
      exportElementAsImage("daily-report-export-area", "YDCTC_Daily_Report");
    } else if (document.getElementById("pane-ledger")?.classList.contains("active")) {
      exportElementAsImage("ledger-export-area", "YDCTC_Monthly_Ledger");
    } else {
      exportElementAsImage("pane-dash", "YDCTC_Dashboard");
    }
  }
});

async function autoLookupStudent() {
  const sId = document.getElementById("f-id").value.trim();
  if (!sId) return;
  const { data } = await sbClient
    .from("student_profiles")
    .select("*")
    .eq("student_id", sId)
    .maybeSingle();
  const hint = document.getElementById("student-status-hint");
  if (data) {
    document.getElementById("f-name").value = data.student_name || "";
    if (data.mobile) document.getElementById("f-mob").value = data.mobile;
    hint.innerText = `✅ পুরনো শিক্ষার্থী পাওয়া গেছে! মোট জমা: ${data.total_paid || 0} ৳ | বর্তমান বকেয়া: ${data.due_fee || 0} ৳`;
  } else {
    hint.innerText = "🆕 নতুন শিক্ষার্থী এন্ট্রি";
  }
}

async function fetchPortalData() {
  toggleBadge(true);
  try {
    const currentMonth = document.getElementById("global-month").value || new Date().toISOString().slice(0, 7);
    const todayStr = new Date().toISOString().slice(0, 10);

    const [incRes, slsRes, expRes, trRes, profRes] = await Promise.all([
      sbClient.from("income_ledger").select("*").order("id", { ascending: true }),
      sbClient.from("sales_service_ledger").select("*").order("id", { ascending: true }),
      sbClient.from("expense_ledger").select("*").order("id", { ascending: true }),
      sbClient.from("transfers_ija").select("*").order("id", { ascending: true }),
      sbClient.from("student_profiles").select("*").order("id", { ascending: true })
    ]);

    const incRows = incRes.data || [];
    const slsRows = slsRes.data || [];
    const expRows = expRes.data || [];
    const trRows = trRes.data || [];
    const profRows = profRes.data || [];
    _latestRows = { incRows, slsRows, expRows, trRows, profRows };

    renderEntryHistoryTables(incRows, slsRows, expRows);

    const mobileMap = {};
    profRows.forEach((p) => {
      if (p.student_id) mobileMap[String(p.student_id).trim()] = String(p.mobile || "").trim();
    });

    let prevIncome = 0, prevExpense = 0, prevDeposit = 0;
    let curIncome = 0, curExpense = 0, curDeposit = 0;
    let allTimeIncome = 0, allTimeExpense = 0, allTimeDeposit = 0, allTimeBank = 0;
    const monthIncomes = [], monthExpenses = [], monthDeposits = [], recentLogs = [];

    incRows.forEach((r) => {
      const m = String(r.month_year || "").slice(0, 7);
      const tot = Number(r.total_paid_now || 0);
      const dStr = String(r.tx_datetime || "").slice(0, 10);
      const recId = String(r.form_no_id || "").trim();
      allTimeIncome += tot;

      const item = {
        date: dStr,
        id: recId,
        name: String(r.student_name || ""),
        desc: "শিক্ষার্থী ফি / আয়",
        instReceiptNo: "",
        course: Number(r.course_fee || 0),
        reg: Number(r.reg_fee || 0),
        other: Number(r.others_fee || 0),
        mode: String(r.pay_mode || ""),
        mobile: mobileMap[recId] || "",
        kind: "আয়",
        total: tot,
        sign: "+"
      };
      recentLogs.push(item);

      if (m && m < currentMonth) prevIncome += tot;
      else if (m === currentMonth) {
        curIncome += tot;
        monthIncomes.push(item);
      }
    });

    slsRows.forEach((s) => {
      const m = String(s.month_year || "").slice(0, 7);
      const tot = Number(s.amount || 0);
      const dStr = String(s.tx_datetime || "").slice(0, 10);
      const vch = String(s.voucher_no || "SLS");
      const pName = String(s.party_name || "");
      const rawDesc = String(s.item_service_desc || "বিক্রয় / সার্ভিস");
      const rcpMatch = rawDesc.match(/\[প্রাতিষ্ঠানিক রিসিট:\s*([^\]]+)\]/);
      const instReceiptNo = rcpMatch ? rcpMatch[1].trim() : "";
      const desc = rawDesc.replace(/\s*\[প্রাতিষ্ঠানিক রিসিট:\s*[^\]]+\]/, "").trim();
      allTimeIncome += tot;

      const item = {
        date: dStr,
        id: vch,
        name: `${pName} (${desc})${instReceiptNo ? ` • রিসিট #${instReceiptNo}` : ""}`,
        partyName: pName,
        desc: desc,
        instReceiptNo: instReceiptNo,
        course: 0,
        reg: 0,
        other: tot,
        mode: String(s.pay_mode || "নগদ ক্যাশ"),
        mobile: String(s.mobile || "").trim(),
        kind: "বিক্রয়/সার্ভিস ভাউচার",
        total: tot,
        sign: "+"
      };
      recentLogs.push(item);

      if (m && m < currentMonth) prevIncome += tot;
      else if (m === currentMonth) {
        curIncome += tot;
        monthIncomes.push(item);
      }
    });

    expRows.forEach((e) => {
      const m = String(e.month_year || "").slice(0, 7);
      const amt = Number(e.amount || 0);
      const dStr = String(e.tx_date || "").slice(0, 10);
      const vch = String(e.voucher_no || "VCH");
      const rawSector = String(e.expense_sector || "");
      const expRcpMatch = rawSector.match(/\[প্রাতিষ্ঠানিক রিসিট:\s*([^\]]+)\]/);
      const expRcpNo = expRcpMatch ? expRcpMatch[1].trim() : "";
      const cleanSector = rawSector.replace(/\s*\[প্রাতিষ্ঠানিক রিসিট:\s*[^\]]+\]/, "").trim();
      allTimeExpense += amt;

      recentLogs.push({
        date: dStr,
        id: vch,
        name: `${cleanSector}${expRcpNo ? ` • রিসিট #${expRcpNo}` : ""}`,
        kind: "ব্যয়",
        mode: "নগদ ক্যাশ",
        mobile: "",
        total: amt,
        sign: "-"
      });

      if (m && m < currentMonth) prevExpense += amt;
      else if (m === currentMonth) {
        curExpense += amt;
        monthExpenses.push({ date: dStr, voucher: vch, sector: `${cleanSector}${expRcpNo ? ` (#${expRcpNo})` : ""}`, amount: amt });
      }
    });

    trRows.forEach((t) => {
      const m = String(t.month_year || "").slice(0, 7);
      const amt = Number(t.amount || 0);
      const dStr = String(t.tx_date || "").slice(0, 10);
      const tType = String(t.transfer_type || "");
      const refNo = String(t.bank_or_ref_no || "N/A");
      allTimeDeposit += amt;
      if (tType.includes("ব্যাংক") || tType.toLowerCase().includes("bank")) allTimeBank += amt;

      recentLogs.push({
        date: dStr,
        id: refNo,
        name: tType,
        kind: "ফাইনাল জমা",
        mode: refNo,
        mobile: "",
        total: amt,
        sign: "-"
      });

      if (m && m < currentMonth) prevDeposit += amt;
      else if (m === currentMonth) {
        curDeposit += amt;
        monthDeposits.push({ date: dStr, type: tType, ref: refNo, amount: amt });
      }
    });

    const prevIja = Math.max(0, prevIncome - prevExpense - prevDeposit);
    const totalFund = prevIja + curIncome;
    const cashInHand = totalFund - curExpense - curDeposit;
    const allTimeCash = allTimeIncome - allTimeExpense - allTimeDeposit;

    document.getElementById("v-ija").innerText = prevIja.toLocaleString() + " ৳";
    document.getElementById("v-inc").innerText = curIncome.toLocaleString() + " ৳";
    document.getElementById("v-fund").innerText = totalFund.toLocaleString() + " ৳";
    document.getElementById("v-exp").innerText = curExpense.toLocaleString() + " ৳";
    document.getElementById("v-dep").innerText = curDeposit.toLocaleString() + " ৳";
    document.getElementById("v-cash").innerText = cashInHand.toLocaleString() + " ৳";

    document.getElementById("at-inc").innerText = allTimeIncome.toLocaleString() + " ৳";
    document.getElementById("at-exp").innerText = allTimeExpense.toLocaleString() + " ৳";
    document.getElementById("at-bank").innerText = allTimeBank.toLocaleString() + " ৳";
    document.getElementById("at-cash").innerText = allTimeCash.toLocaleString() + " ৳";

    document.getElementById("s-inc").innerText = curIncome.toLocaleString() + " ৳";
    document.getElementById("s-ija").innerText = prevIja.toLocaleString() + " ৳";
    document.getElementById("s-fund").innerText = totalFund.toLocaleString() + " ৳";
    document.getElementById("s-exp").innerText = curExpense.toLocaleString() + " ৳";
    document.getElementById("s-dep").innerText = curDeposit.toLocaleString() + " ৳";
    document.getElementById("s-cash").innerText = cashInHand.toLocaleString() + " ৳";

    const mIn = document.getElementById("m-in-body");
    mIn.innerHTML = monthIncomes.length === 0 ? '<tr><td colspan="6">এই মাসে কোনো আয় তথ্য নেই</td></tr>' : "";
    monthIncomes.forEach((r, idx) => {
      mIn.innerHTML += `<tr><td>${idx + 1}</td><td>${r.id}</td><td>${r.name}</td><td>${r.course || "-"}</td><td>${r.reg || "-"}</td><td>${r.other || "-"}</td></tr>`;
    });

    const mEx = document.getElementById("m-ex-body");
    mEx.innerHTML =
      monthExpenses.length === 0 && monthDeposits.length === 0
        ? '<tr><td colspan="4">এই মাসে কোনো ব্যয় বা জমা নেই</td></tr>'
        : "";
    monthExpenses.forEach((e) => {
      mEx.innerHTML += `<tr><td>${e.date}</td><td><span class="vch-tag">${e.voucher}</span></td><td>${e.sector}</td><td style="color:#dc2626; font-weight:700;">${e.amount} ৳</td></tr>`;
    });
    monthDeposits.forEach((d) => {
      mEx.innerHTML += `<tr><td>${d.date}</td><td><span class="vch-tag" style="background:#fef3c7; color:#92400e;">${d.ref}</span></td><td style="color:#d97706; font-weight:700;">🏦 ${d.type}</td><td style="color:#d97706; font-weight:700;">${d.amount} ৳</td></tr>`;
    });

    recentLogs.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const dBody = document.getElementById("dash-table-body");
    dBody.innerHTML = recentLogs.length === 0 ? '<tr><td colspan="7">কোনো লেনদেন পাওয়া যায়নি</td></tr>' : "";
    recentLogs.slice(0, 12).forEach((r) => {
      const amtColor = r.sign === "+" ? "#059669" : "#dc2626";
      let rBtn = "-";
      if (r.kind === "আয়") {
        rBtn = `<button class="btn-sm-3d" style="background:#0878b5;" onclick="showReceipt('${qs(r.date)}','${qs(r.id)}','${qs(r.name)}','ফি আদায়',${r.total},0,'${qs(r.mobile || "")}')">🧾 রিসিট</button>`;
      } else if (r.kind === "বিক্রয়/সার্ভিস ভাউচার") {
        rBtn = `<button class="btn-sm-3d" style="background:#17803d;" onclick="showSalesVoucher('${qs(r.date)}','${qs(r.id)}','${qs(r.partyName || r.name)}','${qs(r.desc)}','${qs(r.mode)}',${r.total},'${qs(r.mobile || "")}','${qs(r.instReceiptNo || "")}')">📄 ভাউচার</button>`;
      }
      dBody.innerHTML += `<tr><td>${r.date}</td><td><strong>${r.id}</strong></td><td>${r.name}</td><td>${r.kind}</td><td>${r.mode}</td>
        <td style="color:${amtColor}; font-weight:800;">${r.sign}${r.total} ৳</td><td>${rBtn}</td></tr>`;
    });

    const dueList = [];
    profRows.forEach((p) => {
      const dueFee = Number(p.due_fee || 0);
      if (p.student_id && dueFee > 0) {
        const fDateStr = String(p.first_pay_date || "").slice(0, 10);
        const diffDays = Math.floor((new Date(todayStr) - new Date(fDateStr)) / (1000 * 60 * 60 * 24));
        const elapsedText = formatElapsedMonthDays(diffDays);
        dueList.push({
          id: String(p.student_id).trim(),
          name: String(p.student_name || ""),
          mobile: String(p.mobile || "").trim(),
          firstDate: fDateStr,
          paid: Number(p.total_paid || 0),
          due: dueFee,
          diffDays: diffDays,
          elapsedText: elapsedText,
          isOverdue: diffDays >= 30
        });
      }
    });

    window._dues = dueList;
    const dueBody = document.getElementById("due-table-body");
    dueBody.innerHTML = dueList.length === 0 ? '<tr><td colspan="7">কোনো বকেয়া শিক্ষার্থী নেই</td></tr>' : "";
    dueList.forEach((d, ix) => {
      const stBadge = d.isOverdue
        ? `<span style="background:#dc2626; color:#fff; padding:3px 9px; border-radius:6px; font-size:12.5px; font-weight:700;">⚠️ ${d.elapsedText} অতিক্রান্ত</span>`
        : `<span style="background:#0284c7; color:#fff; padding:3px 9px; border-radius:6px; font-size:12.5px;">চলমান (${d.elapsedText})</span>`;
      const poBtn = d.isOverdue
        ? `<button class="btn-sm-3d" style="background:#d97706;" onclick="showPayOrder('${qs(d.name)}','${qs(d.id)}','${qs(d.firstDate)}',${d.paid},${d.due},${ix})">📨 পে-অর্ডার স্লিপ</button> <button class="btn-sm-3d" style="background:#25d366;" onclick="waDueDirect(${ix})">💬 হোয়াটসঅ্যাপ</button>`
        : "-";
      dueBody.innerHTML += `<tr><td><strong>${d.id}</strong></td><td>${d.name}</td><td>${d.firstDate}</td><td>${d.paid} ৳</td><td style="color:#d97706; font-weight:800;">${d.due} ৳</td><td>${stBadge}</td><td>${poBtn}</td></tr>`;
    });

    const activeDailyDate = document.getElementById("daily-date")?.value || todayStr;
    updateDailyCashFlowSummary(activeDailyDate);
  } finally {
    toggleBadge(false);
  }
}

async function submitIncome(e) {
  e.preventDefault();
  toggleBadge(true);
  try {
    const sId = document.getElementById("f-id").value.trim();
    const instRcpNo = document.getElementById("f-rcp-no")?.value.trim() || "";
    const sName = document.getElementById("f-name").value.trim();
    let mobile = document.getElementById("f-mob").value.trim();
    const cat = document.getElementById("f-cat").value;
    const payMode = document.getElementById("f-mode").value;
    const amt = Math.round(Number(document.getElementById("f-amt").value || 0));
    const inputDue = Math.max(0, Math.round(Number(document.getElementById("f-due").value || 0)));

    const now = new Date();
    const fDate = now.toISOString().replace("T", " ").slice(0, 16);
    const dStr = now.toISOString().slice(0, 10);
    const monthYear = dStr.slice(0, 7);

    const { data: existing } = await sbClient
      .from("student_profiles")
      .select("*")
      .eq("student_id", sId)
      .maybeSingle();
    if (existing && cat === "কোর্স ফি" && Number(existing.due_fee || 0) > 0 && amt > Number(existing.due_fee)) {
      alert(`বকেয়া ${existing.due_fee} ৳-এর চেয়ে বেশি কোর্স ফি নেওয়া যাবে না।`);
      return;
    }

    const courseFee = cat === "কোর্স ফি" ? amt : 0;
    const regFee = cat === "রেজিঃ ফি" ? amt : 0;
    const othersFee = cat !== "কোর্স ফি" && cat !== "রেজিঃ ফি" ? amt : 0;
    const displayName = instRcpNo ? `${sName} [প্রাতিষ্ঠানিক রিসিট: ${instRcpNo}]` : sName;

    await sbClient.from("income_ledger").insert([
      {
        tx_datetime: fDate,
        month_year: monthYear,
        form_no_id: sId,
        student_name: displayName,
        course_fee: courseFee,
        reg_fee: regFee,
        others_fee: othersFee,
        pay_mode: payMode,
        total_paid_now: amt
      }
    ]);

    let finalPaid = amt;
    let finalDue = inputDue;
    if (existing) {
      if (!mobile) mobile = String(existing.mobile || "").trim();
      const firstDate = String(existing.first_pay_date || dStr).slice(0, 10);
      finalPaid = Number(existing.total_paid || 0) + amt;
      finalDue = cat === "কোর্স ফি" ? Math.max(0, Number(existing.due_fee || 0) - amt) : Number(existing.due_fee || 0);
      const poDate =
        finalDue > 0 ? new Date(new Date(firstDate).getTime() + 30 * 86400000).toISOString().slice(0, 10) : "";
      await sbClient
        .from("student_profiles")
        .update({
          student_name: sName,
          mobile: mobile,
          total_course_fee: finalPaid + finalDue,
          total_paid: finalPaid,
          due_fee: finalDue,
          pay_order_date: poDate
        })
        .eq("student_id", sId);
    } else {
      const poDateNew = finalDue > 0 ? new Date(now.getTime() + 30 * 86400000).toISOString().slice(0, 10) : "";
      await sbClient.from("student_profiles").insert([
        {
          student_id: sId,
          student_name: sName,
          mobile: mobile,
          first_pay_date: dStr,
          total_course_fee: finalPaid + finalDue,
          total_paid: finalPaid,
          due_fee: finalDue,
          pay_order_date: poDateNew
        }
      ]);
    }

    e.target.reset();
    document.getElementById("student-status-hint").innerText = "";
    closeEntryModal();
    await fetchPortalData();
    showReceipt(fDate, sId, sName, `${cat}${instRcpNo ? ` • প্রাতিষ্ঠানিক রিসিট #${instRcpNo}` : ""}`, amt, finalDue, mobile);
  } catch (err) {
    alert("সেভ করতে সমস্যা হয়েছে: " + err.message);
  } finally {
    toggleBadge(false);
  }
}

async function submitSalesVoucher(e) {
  e.preventDefault();
  toggleBadge(true);
  try {
    const partyName = document.getElementById("s-party").value.trim();
    const mobile = document.getElementById("s-mob").value.trim();
    const instReceiptNo = document.getElementById("s-rcp-no").value.trim();
    const rawDesc = document.getElementById("s-desc").value.trim();
    const payMode = document.getElementById("s-mode").value;
    const amt = Math.round(Number(document.getElementById("s-amt").value || 0));

    const now = new Date();
    const fDate = now.toISOString().replace("T", " ").slice(0, 16);
    const dStr = now.toISOString().slice(0, 10);
    const monthYear = dStr.slice(0, 7);

    const { count } = await sbClient.from("sales_service_ledger").select("*", { count: "exact", head: true });
    const voucherNo = "SLS-" + ("00" + ((count || 0) + 1)).slice(-3);
    const storedDesc = instReceiptNo ? `${rawDesc} [প্রাতিষ্ঠানিক রিসিট: ${instReceiptNo}]` : rawDesc;

    await sbClient.from("sales_service_ledger").insert([
      {
        tx_datetime: fDate,
        month_year: monthYear,
        voucher_no: voucherNo,
        source_mode: "বিক্রয় / সার্ভিস",
        party_name: partyName,
        mobile: mobile,
        item_service_desc: storedDesc,
        pay_mode: payMode,
        amount: amt,
        due_amount: 0
      }
    ]);

    e.target.reset();
    closeEntryModal();
    await fetchPortalData();
    showSalesVoucher(fDate, voucherNo, partyName, rawDesc, payMode, amt, mobile, instReceiptNo);
  } catch (err) {
    alert("ভাউচার সেভ করতে সমস্যা হয়েছে: " + err.message);
  } finally {
    toggleBadge(false);
  }
}

async function submitExpense(e) {
  e.preventDefault();
  toggleBadge(true);
  try {
    const dStr = document.getElementById("e-date").value;
    const expRcpNo = document.getElementById("e-rcp-no")?.value.trim() || "";
    const rawSector = document.getElementById("e-desc").value.trim();
    const amt = Math.round(Number(document.getElementById("e-amt").value || 0));
    const monthYear = dStr.slice(0, 7);
    const { count } = await sbClient.from("expense_ledger").select("*", { count: "exact", head: true });
    const vch = "VCH-" + ("00" + ((count || 0) + 1)).slice(-3);
    const sector = expRcpNo ? `${rawSector} [প্রাতিষ্ঠানিক রিসিট: ${expRcpNo}]` : rawSector;

    await sbClient.from("expense_ledger").insert([
      {
        tx_date: dStr,
        month_year: monthYear,
        voucher_no: vch,
        expense_sector: sector,
        amount: amt
      }
    ]);
    e.target.reset();
    document.getElementById("e-date").valueAsDate = new Date();
    closeEntryModal();
    await fetchPortalData();
    alert("বিবিধ অফিস ব্যয় সংরক্ষিত হয়েছে! ভাউচার: " + vch);
  } finally {
    toggleBadge(false);
  }
}

async function submitDeposit(e) {
  e.preventDefault();
  toggleBadge(true);
  try {
    const dStr = document.getElementById("d-date").value;
    const depositType = document.getElementById("d-type").value;
    const refNo = document.getElementById("d-ref").value.trim();
    const amt = Math.round(Number(document.getElementById("d-amt").value || 0));
    const monthYear = dStr.slice(0, 7);

    await sbClient.from("transfers_ija").insert([
      {
        tx_date: dStr,
        month_year: monthYear,
        transfer_type: depositType,
        bank_or_ref_no: refNo,
        amount: amt
      }
    ]);
    e.target.reset();
    document.getElementById("d-date").valueAsDate = new Date();
    closeEntryModal();
    await fetchPortalData();
    alert("অফিস/ব্যাংক ফাইনাল জমা রেকর্ড হয়েছে!");
  } finally {
    toggleBadge(false);
  }
}

function showSalesVoucher(date, vchNo, partyName, desc, payMode, amt, mobile, instReceiptNo = "") {
  const msgText =
    "আসসালামু আলাইকুম, " + partyName + "।\n" +
    "🧾 বিক্রয় / সার্ভিস ভাউচার তৈরি হয়েছে।\n" +
    "ভাউচার নং: " + vchNo + (instReceiptNo ? " (প্রাতিষ্ঠানিক রিসিট: " + instReceiptNo + ")" : "") + "\n" +
    "বিবরণ: " + desc + "\n" +
    "মাধ্যম: " + payMode + "\n" +
    "মোট টাকা: " + amt + " টাকা\n" +
    "তারিখ: " + date + "\n" +
    "— " + PORTAL_OPTIONS.branchName + " (" + PORTAL_OPTIONS.phoneNumber + ")";

  window._wa = { mobile: mobile || "", text: msgText };

  document.getElementById("doc-content").innerHTML = `
    <div style="text-align:center; color:#17803d; font-weight:800; font-size:18px; margin-bottom:12px;">🧾 বিক্রয় / সার্ভিস ভাউচার</div>
    <div class="slip-box">
      <div class="slip-line"><span>ভাউচার নং:</span><strong>${vchNo}</strong></div>
      ${instReceiptNo ? `<div class="slip-line"><span>প্রাতিষ্ঠানিক রিসিট নং:</span><strong>#${instReceiptNo}</strong></div>` : ""}
      <div class="slip-line"><span>তারিখ ও সময়:</span><strong>${date}</strong></div>
      <div class="slip-line"><span>গ্রাহক / ক্রেতা:</span><strong>${partyName}</strong></div>
      <div class="slip-line"><span>বিক্রয় / সার্ভিস বিবরণ:</span><strong>${desc}</strong></div>
      <div class="slip-line"><span>পেমেন্ট মাধ্যম:</span><strong>${payMode}</strong></div>
      <div class="slip-line"><span>মোট পরিশোধিত অর্থ:</span><strong style="color:#17803d; font-size:17px;">${amt} ৳</strong></div>
    </div>
    <div id="wa-box" class="no-print" style="margin-top:12px;">
      <button class="btn-sm-3d" style="background:#25d366; width:100%; padding:12px;" onclick="waOpen(_wa.mobile, _wa.text)">💬 হোয়াটসঅ্যাপে ভাউচার পাঠান</button>
    </div>`;
  document.getElementById("doc-modal").style.display = "flex";
}

function showReceipt(date, id, name, cat, amt, due, mobile) {
  const msgText =
    "আসসালামু আলাইকুম, " + name + "।\n" +
    "✅ আপনার ফি জমা সফল হয়েছে।\n" +
    "আইডি: " + id + "\n" +
    "খাত: " + cat + "\n" +
    "জমা: " + amt + " টাকা\n" +
    "বকেয়া: " + due + " টাকা\n" +
    "তারিখ: " + date + "\n" +
    "— " + PORTAL_OPTIONS.branchName + " (" + PORTAL_OPTIONS.phoneNumber + ")";

  window._wa = { mobile: mobile || "", text: msgText };

  document.getElementById("doc-content").innerHTML = `
    <div style="text-align:center; color:#059669; font-weight:800; font-size:18px; margin-bottom:12px;">✅ পেমেন্ট সফলভাবে সম্পন্ন হয়েছে!</div>
    <div class="slip-box">
      <div class="slip-line"><span>তারিখ ও সময়:</span><strong>${date}</strong></div>
      <div class="slip-line"><span>ফরম / আইডি নং:</span><strong>${id}</strong></div>
      <div class="slip-line"><span>শিক্ষার্থীর নাম:</span><strong>${name}</strong></div>
      <div class="slip-line"><span>ফি এর বিবরণ:</span><strong>${cat}</strong></div>
      <div class="slip-line"><span>আদায়কৃত অর্থ:</span><strong style="color:#0878b5; font-size:17px;">${amt} ৳</strong></div>
      <div class="slip-line"><span>অবশিষ্ট বকেয়া:</span><strong style="color:#dc2626;">${due} ৳</strong></div>
    </div>
    <div id="wa-box" class="no-print" style="margin-top:12px;">
      <button class="btn-sm-3d" style="background:#25d366; width:100%; padding:12px;" onclick="waOpen(_wa.mobile, _wa.text)">💬 হোয়াটসঅ্যাপে রসিদ পাঠান</button>
    </div>`;
  document.getElementById("doc-modal").style.display = "flex";
}

function showPayOrder(name, id, firstDate, paid, due, ix) {
  const dObj = window._dues && typeof ix === "number" ? window._dues[ix] : null;
  const mob = dObj ? dObj.mobile : "";
  const elapsed = dObj && dObj.elapsedText ? dObj.elapsedText : "১ মাস";
  const msgText =
    "আসসালামু আলাইকুম, " + name + " (আইডি " + id + ")।\n" +
    PORTAL_OPTIONS.branchName + " থেকে জানানো যাচ্ছে—আপনার ১ম কিস্তির (" + firstDate + ") পর " + elapsed + " অতিক্রান্ত হয়েছে। বকেয়া " + due + " টাকা পরিশোধের অনুরোধ রইল।\n" +
    "ধন্যবাদ। মোবাইল: " + PORTAL_OPTIONS.phoneNumber;

  window._wa = { mobile: mob, text: msgText };

  document.getElementById("doc-content").innerHTML = `
    <div style="background:#fef3c7; color:#92400e; padding:8px; text-align:center; font-weight:800; border-radius:8px; margin-bottom:12px; border:1px dashed #d97706;">
      ⚠️ ২য় কিস্তি পরিশোধের নোটিশ ও পে-অর্ডার স্লিপ (${elapsed} অতিক্রান্ত)
    </div>
    <p style="font-size:15px; line-height:1.7;">বরাবর, <strong>${name}</strong> (আইডি: <strong>${id}</strong>),<br>
    আপনার ১ম কিস্তি প্রদানের (${firstDate}) পর <strong>${elapsed}</strong> অতিক্রান্ত হয়েছে। প্রতিষ্ঠানের পরিচালকের নির্দেশক্রমে আগামী ৭ কার্যদিবসের মধ্যে বকেয়া ২য় কিস্তির টাকা জমা দেওয়ার জন্য অনুরোধ করা হলো।</p>
    <div class="slip-box">
      <div class="slip-line"><span>ইতোমধ্যে পরিশোধিত:</span><strong>${paid} ৳</strong></div>
      <div class="slip-line"><span>বকেয়া ২য় কিস্তি:</span><strong style="color:#d97706; font-size:17px;">${due} ৳</strong></div>
    </div>
    <div id="wa-box" class="no-print" style="margin-top:12px;">
      <button class="btn-sm-3d" style="background:#25d366; width:100%; padding:12px;" onclick="waOpen(_wa.mobile, _wa.text)">💬 হোয়াটসঅ্যাপে তাগাদা পাঠান</button>
    </div>`;
  document.getElementById("doc-modal").style.display = "flex";
}

function waDueDirect(ix) {
  const d = window._dues[ix];
  const elapsed = d.elapsedText || "১ মাস";
  waOpen(
    d.mobile,
    "আসসালামু আলাইকুম, " + d.name + " (আইডি " + d.id + ")।\n" +
      PORTAL_OPTIONS.branchName + " থেকে জানানো যাচ্ছে—আপনার ১ম কিস্তির (" + d.firstDate + ") পর " + elapsed + " অতিক্রান্ত হয়েছে। বকেয়া " + d.due + " টাকা পরিশোধের অনুরোধ রইল।\n" +
      "ধন্যবাদ। মোবাইল: " + PORTAL_OPTIONS.phoneNumber
  );
}

function closeDocModal() {
  document.getElementById("doc-modal").style.display = "none";
}

function printDocWindow() {
  document.body.classList.add("print-modal");
  window.print();
  document.body.classList.remove("print-modal");
}

function saveDocPDF() {
  exportElementAsPDF("doc-paper-box", "YDCTC_Voucher_Slip.pdf");
}

// 3D কার্ড, লঞ্চার ও লোগো মাউস টিল্ট ইফেক্ট
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(hover: none)").matches) return;
  let cur = null;
  const hero = document.querySelector(".hero-header-3d");
  document.addEventListener("pointermove", function (e) {
    const c = e.target.closest && e.target.closest(".stat-card-3d, .logo-3d-frame, .launcher-card-3d");
    if (cur && cur !== c) {
      cur.style.transform = "";
      cur = null;
    }
    if (c) {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = "perspective(750px) rotateX(" + -y * 7 + "deg) rotateY(" + x * 9 + "deg) translateZ(6px)";
      cur = c;
    }
    if (hero) {
      const hr = hero.getBoundingClientRect();
      if (e.clientY >= hr.top - 40 && e.clientY <= hr.bottom + 40) {
        const hx = (e.clientX - hr.left) / hr.width - 0.5;
        const hy = (e.clientY - hr.top) / hr.height - 0.5;
        hero.style.transform = "perspective(1400px) rotateX(" + -hy * 2 + "deg) rotateY(" + hx * 2.5 + "deg)";
      } else {
        hero.style.transform = "";
      }
    }
  });
})();