const fs = require("fs");

const readJson = (path) => {
	const raw = fs.readFileSync(path, "utf-8");
	return JSON.parse(raw);
};

const writeJson = (path, data) => {
	fs.writeFileSync(path, JSON.stringify(data, null, 2));
};

const afficherFichier = (path) => {
	const contenu = readJson(path);
	console.log(contenu);
};

module.exports = { readJson, writeJson, afficherFichier };
