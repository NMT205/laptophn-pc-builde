const Component = require("../models/component");
exports.page = (req, res) => res.render("builder", { components: Component.all() });
