const statusEl = document.getElementById("status-message");
const locationLabelEl = document.getElementById("location-label");
const currentTempEl = document.getElementById("current-temp");
const currentDescEl = document.getElementById("current-desc");
const currentHumidityEl = document.getElementById("current-humidity");
const currentWindEl = document.getElementById("current-wind");
const currentIconEl = document.getElementById("current-icon");
const forecastEl = document.getElementById("forecast");
const citiesListEl = document.getElementById("cities-list");

const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const locateBtn = document.getElementById("locate-btn");
const searchResultsEl = document.getElementById("search-results");

const monthLabelEl = document.getElementById("month-label");
const calendarDaysEl = document.getElementById("calendar-days");
const prevMonthBtn = document.getElementById("prev-month");
const nextMonthBtn = document.getElementById("next-month");
const selectedDateLabelEl = document.getElementById("selected-date-label");
const addReminderBtn = document.getElementById("add-reminder-btn");
const reminderListEl = document.getElementById("reminder-list");

const reminderModal = document.getElementById("reminder-modal");
const reminderTimeInput = document.getElementById("reminder-time");
const reminderTextInput = document.getElementById("reminder-text");
const saveReminderBtn = document.getElementById("save-reminder");
const cancelReminderBtn = document.getElementById("cancel-reminder");

const clockDateEl = document.getElementById("clock-date");
const clockDialEl = document.getElementById("clock-dial");
const handHourEl = document.getElementById("hand-hour");
const handMinuteEl = document.getElementById("hand-minute");
const handSecondEl = document.getElementById("hand-second");
const digitalTimeEl = document.getElementById("digital-time");
const digitalDateEl = document.getElementById("digital-date");
const zodiacSelectEl = document.getElementById("zodiac-select");
const zodiacTextEl = document.getElementById("zodiac-text");
const zodiacMetaEl = document.getElementById("zodiac-meta");
const clockAnalogEl = document.getElementById("clock-analog");
const clockDigitalEl = document.getElementById("clock-digital");
const toggleClockBtn = document.getElementById("toggle-clock");

const stockUpdatedEl = document.getElementById("stock-updated");
const stockStatusEl = document.getElementById("stock-status");
const stockGridEl = document.getElementById("stock-grid");

const layoutToggleBtn = document.getElementById("layout-toggle");
const layoutResetBtn = document.getElementById("layout-reset");
const cardsContainer = document.querySelector(".cards");
const cards = Array.from(document.querySelectorAll(".card[data-card]"));
const layoutInfoEl = document.getElementById("layout-info");

const STOCK_CONFIG = {
  refreshMs: 60 * 1000,
  endpoint:
    "https://sqt.gtimg.cn/qt?app=tengxuncaijing&q=s_sh000001,s_sz399001,s_sz399006,sh601818,sz002108,sz002212",
  trendEndpoint: "https://push2his.eastmoney.com/api/qt/stock/kline/get",
  trendProxy: "https://api.allorigins.win/raw?url=",
  trendLimit: 240
};

const ZODIAC_SIGNS = [
  { key: "aries", name: "白羊座" },
  { key: "taurus", name: "金牛座" },
  { key: "gemini", name: "双子座" },
  { key: "cancer", name: "巨蟹座" },
  { key: "leo", name: "狮子座" },
  { key: "virgo", name: "处女座" },
  { key: "libra", name: "天秤座" },
  { key: "scorpio", name: "天蝎座" },
  { key: "sagittarius", name: "射手座" },
  { key: "capricorn", name: "摩羯座" },
  { key: "aquarius", name: "水瓶座" },
  { key: "pisces", name: "双鱼座" }
];

const HOROSCOPE_CONFIG = {
  endpoint: "https://ohmanda.com/api/horoscope/",
  proxy: "https://api.allorigins.win/raw?url=",
  cacheKey: "wf_horoscope_v1"
};

let lastHoroscopeDay = null;


const weatherCodeMap = {
  0: "晴朗",
  1: "大部晴朗",
  2: "局部多云",
  3: "多云",
  45: "雾",
  48: "雾",
  51: "毛毛雨",
  53: "小雨",
  55: "中雨",
  56: "冻雨",
  57: "冻雨",
  61: "小雨",
  63: "中雨",
  65: "大雨",
  66: "冻雨",
  67: "冻雨",
  71: "小雪",
  73: "中雪",
  75: "大雪",
  77: "冰粒",
  80: "阵雨",
  81: "强阵雨",
  82: "暴雨",
  85: "阵雪",
  86: "大阵雪",
  95: "雷阵雨",
  96: "雷阵雨",
  99: "雷暴"
};

function weatherIcon(code) {
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅️";
  if (code === 45 || code === 48) return "🌫️";
  if (code >= 51 && code <= 67) return "🌧️";
  if (code >= 71 && code <= 86) return "❄️";
  if (code >= 95) return "⛈️";
  return "🌤️";
}

function setStatus(message) {
  statusEl.textContent = message || "";
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDateLabel(date) {
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function formatMonthLabel(date) {
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long"
  });
}

function formatWeekday(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("zh-CN", { weekday: "short" });
}

function cityLabel(item) {
  return [item.name, item.admin1, item.country].filter(Boolean).join(" · ");
}

function showResults(results) {
  searchResultsEl.innerHTML = "";
  results.forEach((item) => {
    const row = document.createElement("div");
    row.className = "result-item";
    const viewBtn = document.createElement("button");
    viewBtn.className = "result-view";
    viewBtn.textContent = cityLabel(item);
    viewBtn.addEventListener("click", () => {
      searchResultsEl.classList.add("hidden");
      cityInput.value = item.name;
      fetchWeather(item.latitude, item.longitude, cityLabel(item));
    });

    const addBtn = document.createElement("button");
    addBtn.className = "result-add";
    addBtn.textContent = "添加";
    addBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      addCity(item);
    });

    row.appendChild(viewBtn);
    row.appendChild(addBtn);
    searchResultsEl.appendChild(row);
  });
  searchResultsEl.classList.remove("hidden");
}

function hideResults() {
  searchResultsEl.classList.add("hidden");
}

async function searchCity() {
  const query = cityInput.value.trim();
  if (!query) {
    setStatus("请输入城市名称再查询。");
    return;
  }
  setStatus("正在搜索城市...");
  hideResults();
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      query
    )}&count=6&language=zh&format=json`;
    const response = await fetch(url);
    const data = await response.json();
    if (!data.results || data.results.length === 0) {
      setStatus("未找到匹配城市，请换个关键词。");
      return;
    }
    setStatus("选择一个城市查看天气。");
    showResults(data.results);
  } catch (error) {
    setStatus("搜索失败，请稍后重试。");
  }
}

async function fetchWeather(latitude, longitude, label) {
  setStatus("正在获取天气...");
  locationLabelEl.textContent = label || "当前位置";
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`;
    const response = await fetch(url);
    const data = await response.json();
    const current = data.current || {};
    currentTempEl.textContent = Math.round(current.temperature_2m ?? 0);
    currentDescEl.textContent = weatherCodeMap[current.weather_code] || "--";
    currentHumidityEl.textContent = current.relative_humidity_2m ?? "--";
    currentWindEl.textContent = current.wind_speed_10m ?? "--";
    currentIconEl.textContent = weatherIcon(current.weather_code);

    const days = data.daily?.time || [];
    const maxTemps = data.daily?.temperature_2m_max || [];
    const minTemps = data.daily?.temperature_2m_min || [];
    const codes = data.daily?.weather_code || [];

    forecastEl.innerHTML = "";
    days.slice(0, 4).forEach((day, index) => {
      const item = document.createElement("div");
      item.className = "forecast-item";
      item.innerHTML = `
        <div class="day">${formatWeekday(day)}</div>
        <div class="icon">${weatherIcon(codes[index])}</div>
        <div>${Math.round(minTemps[index] ?? 0)}° / ${Math.round(
        maxTemps[index] ?? 0
      )}°</div>
      `;
      forecastEl.appendChild(item);
    });

    setStatus("");
  } catch (error) {
    setStatus("天气获取失败，请稍后重试。");
  }
}

function locateWeather() {
  if (!navigator.geolocation) {
    setStatus("当前浏览器不支持定位。");
    return;
  }
  setStatus("正在定位...");
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      fetchWeather(latitude, longitude, "当前位置");
    },
    () => {
      setStatus("无法获取定位权限，请允许定位或手动搜索。");
    }
  );
}

let savedCities = [];
try {
  savedCities = JSON.parse(localStorage.getItem("wf_cities")) || [];
} catch (error) {
  savedCities = [];
}

function cityKey(city) {
  return `${city.latitude},${city.longitude}`;
}

function saveCities() {
  localStorage.setItem("wf_cities", JSON.stringify(savedCities));
}

function addCity(item) {
  const city = {
    name: item.name,
    admin1: item.admin1,
    country: item.country,
    latitude: item.latitude,
    longitude: item.longitude
  };
  const key = cityKey(city);
  const exists = savedCities.some((c) => cityKey(c) === key);
  if (exists) {
    setStatus("该城市已在列表中。");
    return;
  }
  savedCities.push(city);
  saveCities();
  renderCities();
  setStatus(`已添加：${cityLabel(city)}`);
}

function removeCity(key) {
  savedCities = savedCities.filter((city) => cityKey(city) !== key);
  saveCities();
  renderCities();
}

async function fetchCityWeather(city, cardEl) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,weather_code&timezone=auto`;
    const response = await fetch(url);
    const data = await response.json();
    const current = data.current || {};
    const temp = Math.round(current.temperature_2m ?? 0);
    const code = current.weather_code;
    const icon = weatherIcon(code);
    const desc = weatherCodeMap[code] || "--";

    cardEl.querySelector(".city-icon").textContent = icon;
    cardEl.querySelector(".city-temp").textContent = `${temp}°`;
    cardEl.querySelector(".city-desc").textContent = desc;
  } catch (error) {
    cardEl.querySelector(".city-desc").textContent = "获取失败";
  }
}

function renderCities() {
  citiesListEl.innerHTML = "";
  if (savedCities.length === 0) {
    const empty = document.createElement("div");
    empty.className = "city-card";
    empty.textContent = "暂无常用城市，搜索后点击“添加”。";
    citiesListEl.appendChild(empty);
    return;
  }

  savedCities.forEach((city) => {
    const card = document.createElement("div");
    card.className = "city-card";
    card.dataset.key = cityKey(city);
    card.innerHTML = `
      <div class="city-main">
        <div class="city-name">${city.name}</div>
        <div class="city-meta">${[city.admin1, city.country].filter(Boolean).join(" · ")}</div>
      </div>
      <div class="city-weather">
        <span class="city-icon">--</span>
        <span class="city-temp">--°</span>
      </div>
      <button class="city-remove">移除</button>
      <div class="city-desc">加载中...</div>
    `;
    citiesListEl.appendChild(card);
    fetchCityWeather(city, card);
  });
}


let reminders = {};
let needsReminderSave = false;
try {
  reminders = JSON.parse(localStorage.getItem("wf_reminders")) || {};
} catch (error) {
  reminders = {};
}

Object.values(reminders).forEach((list) => {
  list.forEach((item) => {
    if (!item.id) {
      item.id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      needsReminderSave = true;
    }
  });
});

let currentMonth = new Date();
currentMonth.setDate(1);
let selectedDate = new Date();

function saveReminders() {
  localStorage.setItem("wf_reminders", JSON.stringify(reminders));
}

if (needsReminderSave) saveReminders();

function getReminderList(dateKey) {
  return reminders[dateKey] || [];
}

function sortReminders(list) {
  return list.sort((a, b) => {
    const timeA = a.time || "99:99";
    const timeB = b.time || "99:99";
    return timeA.localeCompare(timeB);
  });
}

function renderReminders() {
  const dateKey = toDateKey(selectedDate);
  selectedDateLabelEl.textContent = formatDateLabel(selectedDate);
  const list = sortReminders([...getReminderList(dateKey)]);
  reminderListEl.innerHTML = "";

  if (list.length === 0) {
    const empty = document.createElement("li");
    empty.className = "reminder-item";
    empty.textContent = "暂无提醒，点击“添加提醒”创建。";
    reminderListEl.appendChild(empty);
  } else {
    list.forEach((reminder) => {
      const item = document.createElement("li");
      item.className = "reminder-item";
      const time = reminder.time ? reminder.time : "全天";
      item.innerHTML = `
      <span class="reminder-time">${time}</span>
      <span class="reminder-text">${reminder.text}</span>
      <button class="reminder-remove" data-id="${reminder.id}">删除</button>
    `;
      reminderListEl.appendChild(item);
    });
  }
}

function renderCalendar() {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  monthLabelEl.textContent = formatMonthLabel(currentMonth);
  calendarDaysEl.innerHTML = "";

  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < startOffset; i += 1) {
    const blank = document.createElement("div");
    blank.className = "day empty";
    calendarDaysEl.appendChild(blank);
  }

  const todayKey = toDateKey(new Date());
  const selectedKey = toDateKey(selectedDate);

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    const dateKey = toDateKey(date);
    const btn = document.createElement("button");
    btn.className = "day";
    btn.textContent = day;
    btn.dataset.date = dateKey;

    if (dateKey === todayKey) {
      btn.classList.add("today");
    }
    if (dateKey === selectedKey) {
      btn.classList.add("selected");
    }
    if (getReminderList(dateKey).length > 0) {
      const dot = document.createElement("span");
      dot.className = "dot";
      btn.appendChild(dot);
    }

    btn.addEventListener("click", () => {
      selectedDate = date;
      renderCalendar();
      renderReminders();
    });
    calendarDaysEl.appendChild(btn);
  }
}

function openModal() {
  reminderTimeInput.value = "";
  reminderTextInput.value = "";
  reminderModal.classList.remove("hidden");
  reminderTextInput.focus();
}

function closeModal() {
  reminderModal.classList.add("hidden");
}

function addReminder() {
  const text = reminderTextInput.value.trim();
  if (!text) {
    setStatus("请输入提醒内容。");
    return;
  }
  const time = reminderTimeInput.value;
  const dateKey = toDateKey(selectedDate);
  reminders[dateKey] = reminders[dateKey] || [];
  reminders[dateKey].push({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text,
    time
  });
  saveReminders();
  closeModal();
  renderCalendar();
  renderReminders();
  setStatus("提醒已保存。");
}

function handleRemoveReminder(event) {
  const btn = event.target.closest("button");
  if (!btn || !btn.classList.contains("reminder-remove")) return;
  const id = btn.dataset.id;
  const dateKey = toDateKey(selectedDate);
  const list = reminders[dateKey] || [];
  const targetIndex = list.findIndex((item) => item.id === id);
  if (targetIndex >= 0) list.splice(targetIndex, 1);
  if (reminders[dateKey].length === 0) {
    delete reminders[dateKey];
  }
  saveReminders();
  renderCalendar();
  renderReminders();
}

searchBtn.addEventListener("click", searchCity);
cityInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") searchCity();
});
locateBtn.addEventListener("click", locateWeather);

prevMonthBtn.addEventListener("click", () => {
  currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1);
  renderCalendar();
});
nextMonthBtn.addEventListener("click", () => {
  currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);
  renderCalendar();
});

addReminderBtn.addEventListener("click", openModal);
saveReminderBtn.addEventListener("click", addReminder);
cancelReminderBtn.addEventListener("click", closeModal);
reminderModal.addEventListener("click", (event) => {
  if (event.target === reminderModal) closeModal();
});
reminderListEl.addEventListener("click", handleRemoveReminder);

citiesListEl.addEventListener("click", (event) => {
  const btn = event.target.closest("button");
  if (!btn || !btn.classList.contains("city-remove")) return;
  const card = btn.closest(".city-card");
  if (!card) return;
  removeCity(card.dataset.key);
});

toggleClockBtn.addEventListener("click", () => {
  setClockMode(clockMode === "digital" ? "analog" : "digital");
});

layoutToggleBtn.addEventListener("click", () => {
  if (layoutEditing) {
    disableLayoutEditing();
  } else {
    enableLayoutEditing();
  }
});

layoutResetBtn.addEventListener("click", resetLayout);

document.addEventListener("click", (event) => {
  if (!searchResultsEl.contains(event.target) && event.target !== cityInput) {
    hideResults();
  }
});

window.addEventListener("resize", () => {
  applyResponsiveLayout();
  if (layoutData && !layoutEditing && !isMobileLayout()) {
    applyLayout(layoutData);
  }
});

function buildClockTicks() {
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < 60; i += 5) {
    const tick = document.createElement("span");
    tick.className = `tick${i % 15 === 0 ? " major" : ""}`;
    tick.style.transform = `translateX(-50%) rotate(${i * 6}deg)`;
    fragment.appendChild(tick);
  }
  clockDialEl.prepend(fragment);
}

let clockMode = localStorage.getItem("wf_clock_mode") || "analog";

function setClockMode(mode) {
  clockMode = mode === "digital" ? "digital" : "analog";
  const isDigital = clockMode === "digital";
  clockAnalogEl.classList.toggle("clock-hidden", isDigital);
  clockDigitalEl.classList.toggle("clock-hidden", !isDigital);
  toggleClockBtn.textContent = isDigital ? "指针样式" : "数字样式";
  localStorage.setItem("wf_clock_mode", clockMode);
}

function updateClock() {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  const hourDeg = (hours % 12) * 30 + minutes * 0.5;
  const minuteDeg = minutes * 6 + seconds * 0.1;
  const secondDeg = seconds * 6;

  handHourEl.style.transform = `translateX(-50%) rotate(${hourDeg}deg)`;
  handMinuteEl.style.transform = `translateX(-50%) rotate(${minuteDeg}deg)`;
  handSecondEl.style.transform = `translateX(-50%) rotate(${secondDeg}deg)`;

  digitalTimeEl.textContent = now.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
  const solarText = now.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short"
  });
  clockDateEl.textContent = solarText;
  digitalDateEl.textContent = getLunarDateText(now);
  if (zodiacSelectEl) {
    const today = getTodayKey();
    if (today !== lastHoroscopeDay) {
      lastHoroscopeDay = today;
      updateHoroscope(zodiacSelectEl.value || "aries");
    }
  }
}

const LAYOUT_STORAGE_KEY = "wf_layout_v1";
let layoutEditing = false;
let layoutData = null;
const SNAP_THRESHOLD = 10;
const PUSH_GAP = 12;
const MOBILE_BREAKPOINT = 760;
let guideVertical = null;
let guideHorizontal = null;

function getCardId(card) {
  return card.dataset.card;
}

function getContainerRect() {
  return cardsContainer.getBoundingClientRect();
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function addResizeHandles() {
  cards.forEach((card) => {
    if (card.querySelector(".resize-handle")) return;
    const handle = document.createElement("div");
    handle.className = "resize-handle";
    card.appendChild(handle);
  });
}

function ensureGuides() {
  if (!guideVertical) {
    guideVertical = document.createElement("div");
    guideVertical.className = "guide-line vertical";
    cardsContainer.appendChild(guideVertical);
  }
  if (!guideHorizontal) {
    guideHorizontal = document.createElement("div");
    guideHorizontal.className = "guide-line horizontal";
    cardsContainer.appendChild(guideHorizontal);
  }
}

function showGuides(x, y) {
  if (guideVertical) {
    if (typeof x === "number") {
      guideVertical.style.left = `${x}px`;
      guideVertical.style.display = "block";
    } else {
      guideVertical.style.display = "none";
    }
  }
  if (guideHorizontal) {
    if (typeof y === "number") {
      guideHorizontal.style.top = `${y}px`;
      guideHorizontal.style.display = "block";
    } else {
      guideHorizontal.style.display = "none";
    }
  }
}

function hideGuides() {
  showGuides(null, null);
}

function updateLayoutInfo(rect) {
  if (!layoutInfoEl) return;
  layoutInfoEl.textContent = `X:${Math.round(rect.x)} Y:${Math.round(rect.y)} W:${Math.round(
    rect.width
  )} H:${Math.round(rect.height)}`;
}

function getCardInfo(card) {
  const containerRect = getContainerRect();
  const rect = card.getBoundingClientRect();
  return {
    x: rect.left - containerRect.left,
    y: rect.top - containerRect.top,
    width: rect.width,
    height: rect.height
  };
}

function getCardRects() {
  const containerRect = getContainerRect();
  return cards.map((card) => {
    const rect = card.getBoundingClientRect();
    const left = rect.left - containerRect.left;
    const top = rect.top - containerRect.top;
    const width = rect.width;
    const height = rect.height;
    return {
      id: getCardId(card),
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      centerX: left + width / 2,
      centerY: top + height / 2
    };
  });
}

function isOverlapRect(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function getSnapLines(ignoreId) {
  const containerRect = getContainerRect();
  const lines = {
    x: [0, containerRect.width / 2, containerRect.width],
    y: [0, containerRect.height / 2]
  };
  getCardRects().forEach((rect) => {
    if (rect.id === ignoreId) return;
    lines.x.push(rect.left, rect.centerX, rect.right);
    lines.y.push(rect.top, rect.centerY, rect.bottom);
  });
  return lines;
}

function snapValue(value, candidates) {
  let snapped = null;
  let minDelta = SNAP_THRESHOLD + 1;
  candidates.forEach((candidate) => {
    const delta = Math.abs(candidate - value);
    if (delta < minDelta) {
      minDelta = delta;
      snapped = candidate;
    }
  });
  return snapped;
}

function getSnapForMove(x, y, width, height, lines) {
  let bestX = { delta: SNAP_THRESHOLD + 1, value: x, guide: null };
  let bestY = { delta: SNAP_THRESHOLD + 1, value: y, guide: null };

  lines.x.forEach((line) => {
    const leftDelta = Math.abs(line - x);
    if (leftDelta < bestX.delta) {
      bestX = { delta: leftDelta, value: line, guide: line };
    }
    const centerDelta = Math.abs(line - (x + width / 2));
    if (centerDelta < bestX.delta) {
      bestX = { delta: centerDelta, value: line - width / 2, guide: line };
    }
    const rightDelta = Math.abs(line - (x + width));
    if (rightDelta < bestX.delta) {
      bestX = { delta: rightDelta, value: line - width, guide: line };
    }
  });

  lines.y.forEach((line) => {
    const topDelta = Math.abs(line - y);
    if (topDelta < bestY.delta) {
      bestY = { delta: topDelta, value: line, guide: line };
    }
    const centerDelta = Math.abs(line - (y + height / 2));
    if (centerDelta < bestY.delta) {
      bestY = { delta: centerDelta, value: line - height / 2, guide: line };
    }
    const bottomDelta = Math.abs(line - (y + height));
    if (bottomDelta < bestY.delta) {
      bestY = { delta: bottomDelta, value: line - height, guide: line };
    }
  });

  return {
    x: bestX.delta <= SNAP_THRESHOLD ? bestX.value : x,
    y: bestY.delta <= SNAP_THRESHOLD ? bestY.value : y,
    guideX: bestX.delta <= SNAP_THRESHOLD ? bestX.guide : null,
    guideY: bestY.delta <= SNAP_THRESHOLD ? bestY.guide : null
  };
}

function getLunarDateText(date) {
  try {
    const formatter = new Intl.DateTimeFormat("zh-CN-u-ca-chinese", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
    return `农历 ${formatter.format(date)}`;
  } catch (error) {
    return `农历 ${date.toLocaleDateString("zh-CN")}`;
  }
}

function renderZodiacOptions() {
  if (!zodiacSelectEl) return;
  zodiacSelectEl.innerHTML = "";
  ZODIAC_SIGNS.forEach((sign) => {
    const option = document.createElement("option");
    option.value = sign.key;
    option.textContent = sign.name;
    zodiacSelectEl.appendChild(option);
  });
}

function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function loadHoroscopeCache() {
  try {
    const raw = localStorage.getItem(HOROSCOPE_CONFIG.cacheKey);
    return raw ? JSON.parse(raw) : {};
  } catch (error) {
    return {};
  }
}

function saveHoroscopeCache(cache) {
  localStorage.setItem(HOROSCOPE_CONFIG.cacheKey, JSON.stringify(cache));
}

async function fetchHoroscope(sign) {
  const url = `${HOROSCOPE_CONFIG.endpoint}${sign}/`;
  const tryFetch = async (target) => {
    const response = await fetch(target);
    if (!response.ok) throw new Error("horoscope fetch failed");
    return response.json();
  };
  try {
    return await tryFetch(url);
  } catch (error) {
    return tryFetch(`${HOROSCOPE_CONFIG.proxy}${encodeURIComponent(url)}`);
  }
}

async function updateHoroscope(sign) {
  if (!zodiacTextEl || !zodiacMetaEl) return;
  const cache = loadHoroscopeCache();
  const today = getTodayKey();
  const cached = cache[sign];
  if (cached && cached.date === today) {
    zodiacTextEl.textContent = cached.text;
    zodiacMetaEl.textContent = `更新 ${cached.date}`;
    return;
  }

  zodiacTextEl.textContent = "加载中...";
  try {
    const data = await fetchHoroscope(sign);
    const text = data?.horoscope || "暂无内容";
    const date = data?.date || today;
    zodiacTextEl.textContent = text;
    zodiacMetaEl.textContent = `更新 ${date}`;
    cache[sign] = { text, date };
    saveHoroscopeCache(cache);
  } catch (error) {
    zodiacTextEl.textContent = "获取失败";
    zodiacMetaEl.textContent = "";
  }
}

function initHoroscope() {
  if (!zodiacSelectEl) return;
  renderZodiacOptions();
  const saved = localStorage.getItem("wf_zodiac_sign") || "aries";
  zodiacSelectEl.value = saved;
  if (!zodiacSelectEl.value) {
    zodiacSelectEl.value = "aries";
  }
  lastHoroscopeDay = getTodayKey();
  updateHoroscope(zodiacSelectEl.value);
  zodiacSelectEl.addEventListener("change", () => {
    const sign = zodiacSelectEl.value;
    localStorage.setItem("wf_zodiac_sign", sign);
    updateHoroscope(sign);
  });
}

function findAvailableY(left, width, height, startY, ignoreId) {
  let y = startY;
  let guard = 0;
  while (guard < 200) {
    const rect = { left, top: y, right: left + width, bottom: y + height };
    const collision = getCardRects().find(
      (item) => item.id !== ignoreId && isOverlapRect(rect, item)
    );
    if (!collision) return y;
    y = collision.bottom + PUSH_GAP;
    guard += 1;
  }
  return y;
}

function resolveOverlaps(activeCard) {
  const activeId = getCardId(activeCard);
  const activeRect = getCardRects().find((rect) => rect.id === activeId);
  if (!activeRect) return;

  cards.forEach((card) => {
    const id = getCardId(card);
    if (id === activeId) return;
    const rects = getCardRects();
    const rect = rects.find((item) => item.id === id);
    if (!rect) return;
    if (isOverlapRect(activeRect, rect)) {
      const containerRect = getContainerRect();
      const left = clamp(rect.left, 0, containerRect.width - rect.width);
      const newTop = findAvailableY(left, rect.width, rect.height, activeRect.bottom + PUSH_GAP, id);
      card.style.left = `${left}px`;
      card.style.top = `${newTop}px`;
    }
  });
  updateContainerHeight();
}

function readLayoutFromDom() {
  const containerRect = getContainerRect();
  const data = {
    container: {
      width: containerRect.width,
      height: containerRect.height
    },
    cards: {}
  };
  cards.forEach((card) => {
    const rect = card.getBoundingClientRect();
    data.cards[getCardId(card)] = {
      x: rect.left - containerRect.left,
      y: rect.top - containerRect.top,
      width: rect.width,
      height: rect.height
    };
  });
  return data;
}

function applyLayout(data) {
  if (!data || !data.cards) return;
  const containerRect = getContainerRect();
  const scaleX =
    data.container?.width && containerRect.width
      ? containerRect.width / data.container.width
      : 1;
  const scaleY =
    data.container?.height && containerRect.height
      ? containerRect.height / data.container.height
      : 1;

  cardsContainer.classList.add("free-layout");
  let maxBottom = 0;
  cards.forEach((card) => {
    const id = getCardId(card);
    const info = data.cards[id];
    if (!info) return;
    const width = info.width * scaleX;
    const height = info.height * scaleY;
    const left = info.x * scaleX;
    const top = info.y * scaleY;
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
    card.style.width = `${width}px`;
    card.style.height = `${height}px`;
    maxBottom = Math.max(maxBottom, top + height);
  });
  cardsContainer.style.height = `${maxBottom}px`;
}

function clearLayoutStyles() {
  cardsContainer.classList.remove("free-layout");
  cardsContainer.style.height = "";
  cards.forEach((card) => {
    card.style.left = "";
    card.style.top = "";
    card.style.width = "";
    card.style.height = "";
  });
}

function loadLayout() {
  try {
    const raw = localStorage.getItem(LAYOUT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

function saveLayout(data) {
  layoutData = data;
  localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(data));
}

function updateContainerHeight() {
  let maxBottom = 0;
  cards.forEach((card) => {
    const top = parseFloat(card.style.top) || 0;
    const height = parseFloat(card.style.height) || card.offsetHeight;
    maxBottom = Math.max(maxBottom, top + height);
  });
  cardsContainer.style.height = `${maxBottom}px`;
}

function enableLayoutEditing() {
  if (!layoutData) {
    layoutData = readLayoutFromDom();
  }
  applyLayout(layoutData);
  layoutEditing = true;
  cardsContainer.classList.add("layout-editing");
  layoutToggleBtn.textContent = "锁定布局";
  ensureGuides();
}

function disableLayoutEditing() {
  layoutEditing = false;
  cardsContainer.classList.remove("layout-editing");
  layoutToggleBtn.textContent = "解锁布局";
  saveLayout(readLayoutFromDom());
  hideGuides();
}

function resetLayout() {
  layoutEditing = false;
  layoutData = null;
  localStorage.removeItem(LAYOUT_STORAGE_KEY);
  cardsContainer.classList.remove("layout-editing");
  clearLayoutStyles();
  layoutToggleBtn.textContent = "解锁布局";
  hideGuides();
}

function initLayoutFromStorage() {
  const stored = loadLayout();
  if (stored) {
    layoutData = stored;
    applyLayout(layoutData);
    layoutToggleBtn.textContent = "解锁布局";
  }
  if (cards[0]) updateLayoutInfo(getCardInfo(cards[0]));
}

function isMobileLayout() {
  return window.innerWidth <= MOBILE_BREAKPOINT;
}

function applyResponsiveLayout() {
  if (isMobileLayout()) {
    if (layoutEditing) disableLayoutEditing();
    clearLayoutStyles();
    layoutToggleBtn.disabled = true;
    layoutResetBtn.disabled = true;
  } else {
    layoutToggleBtn.disabled = false;
    layoutResetBtn.disabled = false;
    if (layoutData) applyLayout(layoutData);
  }
}

function shouldIgnoreDragTarget(target) {
  if (!target) return false;
  return Boolean(
    target.closest(
      "button, input, textarea, select, a, .search-results, .resize-handle"
    )
  );
}

function bindDragAndResize() {
  cards.forEach((card) => {
    card.addEventListener("pointerdown", (event) => {
      if (!layoutEditing) return;
      if (shouldIgnoreDragTarget(event.target)) return;
      event.preventDefault();
      const containerRect = getContainerRect();
      const rect = card.getBoundingClientRect();
      const startX = event.clientX;
      const startY = event.clientY;
      const originX = rect.left - containerRect.left;
      const originY = rect.top - containerRect.top;
      const width = rect.width;
      const height = rect.height;
      const snapLines = getSnapLines(getCardId(card));

      const handleMove = (moveEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        let nextX = clamp(originX + dx, 0, containerRect.width - width);
        let nextY = Math.max(originY + dy, 0);

        const snapped = getSnapForMove(nextX, nextY, width, height, snapLines);
        nextX = snapped.x;
        nextY = snapped.y;

        const target = {
          left: nextX,
          top: nextY,
          right: nextX + width,
          bottom: nextY + height
        };

        card.style.left = `${target.left}px`;
        card.style.top = `${target.top}px`;
        resolveOverlaps(card);
        updateContainerHeight();
        showGuides(snapped.guideX, snapped.guideY);
        updateLayoutInfo({ x: target.left, y: target.top, width, height });
      };

      const handleUp = () => {
        document.removeEventListener("pointermove", handleMove);
        document.removeEventListener("pointerup", handleUp);
        saveLayout(readLayoutFromDom());
        hideGuides();
      };

      document.addEventListener("pointermove", handleMove);
      document.addEventListener("pointerup", handleUp);
    });

    const handle = card.querySelector(".resize-handle");
    if (!handle) return;
    handle.addEventListener("pointerdown", (event) => {
      if (!layoutEditing) return;
      event.preventDefault();
      event.stopPropagation();
      const containerRect = getContainerRect();
      const rect = card.getBoundingClientRect();
      const startX = event.clientX;
      const startY = event.clientY;
      const originWidth = rect.width;
      const originHeight = rect.height;
      const originLeft = rect.left - containerRect.left;
      const originTop = rect.top - containerRect.top;
      const minWidth = 220;
      const minHeight = 180;
      const snapLines = getSnapLines(getCardId(card));

      const handleMove = (moveEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        const maxWidth = containerRect.width - originLeft;
        let nextWidth = clamp(originWidth + dx, minWidth, maxWidth);
        let nextHeight = Math.max(originHeight + dy, minHeight);

        const snapRight = snapValue(originLeft + nextWidth, snapLines.x);
        const snapBottom = snapValue(originTop + nextHeight, snapLines.y);
        if (typeof snapRight === "number") nextWidth = Math.max(minWidth, snapRight - originLeft);
        if (typeof snapBottom === "number")
          nextHeight = Math.max(minHeight, snapBottom - originTop);

        card.style.width = `${nextWidth}px`;
        card.style.height = `${nextHeight}px`;
        resolveOverlaps(card);
        updateContainerHeight();
        showGuides(typeof snapRight === "number" ? snapRight : null, typeof snapBottom === "number" ? snapBottom : null);
        updateLayoutInfo({
          x: originLeft,
          y: originTop,
          width: nextWidth,
          height: nextHeight
        });
      };

      const handleUp = () => {
        document.removeEventListener("pointermove", handleMove);
        document.removeEventListener("pointerup", handleUp);
        saveLayout(readLayoutFromDom());
        hideGuides();
      };

      document.addEventListener("pointermove", handleMove);
      document.addEventListener("pointerup", handleUp);
    });
  });
}

function decodeQuoteBuffer(buffer) {
  const utf8Text = new TextDecoder("utf-8").decode(buffer);
  if (utf8Text.includes("v_s_")) return utf8Text;
  try {
    return new TextDecoder("gbk").decode(buffer);
  } catch (error) {
    return utf8Text;
  }
}

function parseQtQuotes(text) {
  const result = {};
  const entries = text.split(";").map((item) => item.trim()).filter(Boolean);
  entries.forEach((entry) => {
    const match = entry.match(/v_([a-z0-9_]+)=\"([^\"]*)\"/i);
    if (!match) return;
    const code = match[1];
    const fields = match[2].split("~");
    if (fields.length < 6) return;
    const price = Number(fields[3]);
    if (!Number.isFinite(price)) return;
    let change = 0;
    let changePct = 0;
    if (code.startsWith("s_")) {
      change = Number(fields[4]);
      changePct = Number(fields[5]);
    } else {
      const prevClose = Number(fields[4]);
      if (Number.isFinite(prevClose) && prevClose !== 0) {
        change = price - prevClose;
        changePct = (change / prevClose) * 100;
      }
    }
    result[code] = { price, change, changePct };
  });
  return result;
}

function formatStockNumber(value) {
  if (!Number.isFinite(value)) return "--";
  return value.toFixed(2);
}

function updateStockItem(itemEl, data) {
  const valueEl = itemEl.querySelector(".stock-value");
  const deltaEl = itemEl.querySelector(".stock-delta");
  const pctEl = itemEl.querySelector(".stock-pct");
  const stripEl = itemEl.querySelector(".stock-strip");
  itemEl.classList.remove("stock-up", "stock-down", "stock-flat");

  if (!data) {
    valueEl.textContent = "--";
    deltaEl.textContent = "--";
    pctEl.textContent = "--";
    if (stripEl) stripEl.textContent = "今日涨跌 --";
    itemEl.classList.add("stock-flat");
    return;
  }

  const change = Number.isFinite(data.change) ? data.change : 0;
  const changePct = Number.isFinite(data.changePct) ? data.changePct : 0;
  valueEl.textContent = formatStockNumber(data.price);
  const sign = change > 0 ? "+" : change < 0 ? "-" : "";
  deltaEl.textContent = `${sign}${formatStockNumber(Math.abs(change))}`;
  pctEl.textContent = `${sign}${formatStockNumber(Math.abs(changePct))}%`;
  if (stripEl) stripEl.textContent = `今日涨跌 ${sign}${formatStockNumber(Math.abs(changePct))}%`;

  if (change > 0) itemEl.classList.add("stock-up");
  else if (change < 0) itemEl.classList.add("stock-down");
  else itemEl.classList.add("stock-flat");
}

function resizeCanvasToDisplaySize(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  const displayWidth = Math.max(1, Math.round(width * ratio));
  const displayHeight = Math.max(1, Math.round(height * ratio));
  if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
    canvas.width = displayWidth;
    canvas.height = displayHeight;
  }
  return { width: displayWidth, height: displayHeight };
}

function drawSparkline(canvas, values, color) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, height } = resizeCanvasToDisplaySize(canvas);
  ctx.clearRect(0, 0, width, height);

  if (!values || values.length < 2) {
    ctx.strokeStyle = "#c7d9ee";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
    return;
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const step = width / (values.length - 1);

  ctx.lineWidth = 2;
  ctx.strokeStyle = color;
  ctx.beginPath();
  values.forEach((value, index) => {
    const x = index * step;
    const y = height - ((value - min) / range) * (height - 4) - 2;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

function getChinaMarketStatus() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  const parts = formatter.formatToParts(now);
  const weekday = parts.find((p) => p.type === "weekday")?.value || "";
  const hour = Number(parts.find((p) => p.type === "hour")?.value || 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value || 0);
  const minutes = hour * 60 + minute;

  const isWeekend = weekday.includes("六") || weekday.includes("日");
  if (isWeekend) return "已闭市";

  const open1 = 9 * 60 + 30;
  const close1 = 11 * 60 + 30;
  const open2 = 13 * 60;
  const close2 = 15 * 60;
  if ((minutes >= open1 && minutes <= close1) || (minutes >= open2 && minutes <= close2)) {
    return "开市中";
  }
  return "已闭市";
}

function updateMarketStatus() {
  if (!stockStatusEl) return;
  stockStatusEl.textContent = getChinaMarketStatus();
}

async function fetchTrendData(secid) {
  const params = new URLSearchParams({
    secid,
    klt: "1",
    fqt: "1",
    lmt: String(STOCK_CONFIG.trendLimit),
    beg: "0",
    end: "20500101",
    fields1: "f1,f2,f3",
    fields2: "f51,f52,f53,f54,f55,f56,f57,f58,f59,f60,f61"
  });
  const url = `${STOCK_CONFIG.trendEndpoint}?${params.toString()}`;
  const tryFetch = async (target) => {
    const response = await fetch(target);
    if (!response.ok) throw new Error("trend fetch failed");
    return response.json();
  };
  try {
    return await tryFetch(url);
  } catch (error) {
    const proxyUrl = `${STOCK_CONFIG.trendProxy}${encodeURIComponent(url)}`;
    return tryFetch(proxyUrl);
  }
}

async function updateSparklines() {
  if (!stockGridEl) return;
  const items = Array.from(stockGridEl.querySelectorAll(".stock-item"));
  await Promise.all(
    items.map(async (item) => {
      const canvas = item.querySelector(".sparkline");
      const secid = canvas?.dataset.secid;
      if (!secid) return;
      try {
        const data = await fetchTrendData(secid);
        const klines = data?.data?.klines || [];
        const values = klines
          .map((line) => Number(line.split(",")[2]))
          .filter((value) => Number.isFinite(value));
        const isUp = item.classList.contains("stock-up");
        const isDown = item.classList.contains("stock-down");
        const color = isUp ? "#d64545" : isDown ? "#1e9b55" : "#6d8aa8";
        drawSparkline(canvas, values, color);
      } catch (error) {
        drawSparkline(canvas, null, "#6d8aa8");
      }
    })
  );
}

async function fetchStocks() {
  if (!stockGridEl) return;
  try {
    const response = await fetch(STOCK_CONFIG.endpoint);
    if (!response.ok) throw new Error("Stock fetch failed");
    const buffer = await response.arrayBuffer();
    const text = decodeQuoteBuffer(buffer);
    const data = parseQtQuotes(text);
    stockGridEl.querySelectorAll(".stock-item").forEach((item) => {
      const code = item.dataset.code;
      updateStockItem(item, data[code]);
    });
    const now = new Date();
    stockUpdatedEl.textContent = `更新 ${now.toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    })}`;
    updateMarketStatus();
    updateSparklines();
  } catch (error) {
    stockUpdatedEl.textContent = "获取失败";
    stockGridEl.querySelectorAll(".stock-item").forEach((item) => {
      updateStockItem(item, null);
    });
    updateMarketStatus();
    updateSparklines();
  }
}

renderCalendar();
renderReminders();
renderCities();
buildClockTicks();
setClockMode(clockMode);
updateClock();
setInterval(updateClock, 1000);
fetchStocks();
setInterval(fetchStocks, STOCK_CONFIG.refreshMs);
addResizeHandles();
bindDragAndResize();
initLayoutFromStorage();
applyResponsiveLayout();
initHoroscope();
locateWeather();
