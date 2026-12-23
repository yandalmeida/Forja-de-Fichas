try {
  HB = JSON.parse(localStorage.getItem(HK) || '{}') || {};
} catch (e) {
  HB = {};
}
