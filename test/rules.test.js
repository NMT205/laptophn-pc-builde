const test = require("node:test");
const assert = require("node:assert");
const { check } = require("../src/services/compatibility");

test("báo lỗi khi khác socket", () => {
  const errors = check({ cpu: { specs: { socket: "AM5", watt: 65 } }, main: { specs: { socket: "LGA1700" } } });
  assert.equal(errors.length, 1);
});
test("cấu hình khớp không có lỗi", () => {
  const errors = check({ cpu: { specs: { socket: "AM5", watt: 65 } }, main: { specs: { socket: "AM5" } } });
  assert.deepEqual(errors, []);
});
