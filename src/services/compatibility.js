// build = { cpu: component, main: component, ... }
const watts = (b) => Math.round(((b.cpu?.specs.watt || 0) + (b.vga?.specs.watt || 0) + 100) * 1.3);

function check(b) {
  const { cpu, main, ram, psu } = b;
  const box = b.case;
  const errors = [];
  if (cpu && main && cpu.specs.socket !== main.specs.socket)
    errors.push(`CPU ${cpu.specs.socket} không lắp được mainboard ${main.specs.socket}. Hãy đổi CPU hoặc mainboard.`);
  if (main && ram && main.specs.ramType !== ram.specs.ramType)
    errors.push(`Mainboard dùng ${main.specs.ramType}, RAM là ${ram.specs.ramType}. Hãy đổi RAM.`);
  if (main && box && !String(box.specs.fits).split(",").includes(main.specs.form))
    errors.push(`Case không vừa mainboard ${main.specs.form}. Hãy chọn case khác.`);
  if (psu && psu.specs.power < watts(b))
    errors.push(`Nguồn ${psu.specs.power}W không đủ. Hãy chọn nguồn từ ${watts(b)}W.`);
  return errors;
}
module.exports = { check, watts };
