const express = require("express");
const fs = require("fs");
const app = express();
const { readJson, afficherFichier, writeJson } = require("./fileManager");
const path = require("path");

app.use(express.json());

const postsFilePath = path.join(__dirname, "data/posts.json");
const commentsFilePath = path.join(__dirname, "data/comments.json");

// base url call
app.get("/", (req, res) => {
	res.send("Bienvenue sur l’API du mini-blog !");
});

// display posts in console
app.get("/posts/afficher", (req, res) => {
	afficherFichier(postsFilePath);
	res.send("Check the console of posts");
});

// get all posts
app.get("/posts", (req, res) => {
	let posts = readJson(postsFilePath);
	let query = req.query;
	if (query) {
		for (let prop in query) {
			posts = posts.filter((f) => {
				if (Object.hasOwn(f, prop)) return f[prop] == query[prop];
				return false;
			});
		}
	}
	res.json(posts);
});

// get post by id
app.get("/posts/:id", (req, res) => {
	let id = parseInt(req.params.id);
	try {
		if (!id) throw Error("ID is invalid");
		let posts = readJson(postsFilePath);
		let post = posts.find((f) => f.id == id);
		if (post) res.status(200).json(post);
		else throw Error(`Post with ID ${id} doesnt exist`);
	} catch (e) {
		res.status(500).send(e.message);
	}
	let posts = readJson(postsFilePath);
	res.json(posts);
});

// add a post
app.post("/posts", (req, res) => {
	let post = req.body;
	try {
		let posts = readJson(postsFilePath);
		post.id = post.length + 1;
		posts.push(post);
		writeJson(postsFilePath, posts);
		res.status(200).send("Post added successfully");
	} catch (e) {
		res.status(500).send("Oops something went wrong");
	}
});

// update a post
app.patch("/posts/:id", (req, res) => {
	try {
		let id = parseInt(req.params.id);
		if (!id) throw Error("Invalid post id");
		let data = req.body;
		if (!data) throw Error("Missing data to update the post");
		let posts = readJson(postsFilePath);
		let post = posts.find((f) => f.id == id);
		for (let prop in data) {
			if (!Object.hasOwn(post, prop) || prop == "id") continue; // disallow overwriting of id
			post[prop] = data[prop];
		}

		writeJson(postsFilePath, posts);
		res.status(200).send("Post updated successfully");
	} catch (e) {
		res.status(500).send(e.message);
	}
});

// delete a post
app.delete("/posts/:id", (req, res) => {
	try {
		if (req.headers["x-user"] !== "admin") throw Error("Do not have permissions for this action");

		let id = parseInt(req.params.id);
		if (!id) throw Error("Invalid post id");

		let posts = readJson(postsFilePath);
		let postIndex = posts.findIndex((f) => f.id == id);
		if (postIndex < 0) throw Error("Post with id:" + id + " doesnt exist");
		posts.splice(postIndex, 1);
		writeJson(postsFilePath, posts);
		res.status(200).send("Post " + id + " deleted successfully");
	} catch (e) {
		res.status(500).send(e.message);
	}
});

// get comments for the post
app.get("/posts/:id/comments", (req, res) => {
	let postId = parseInt(req.params.id);
	try {
		if (!postId) throw Error("Invalid post id");
		let comments = readJson(commentsFilePath);
		let postComments = comments.filter((c) => c.postId == postId);
		res.status(200).json(postComments);
	} catch (e) {
		res.status(500).send(e.message);
	}
});

// add a comment for the post
app.post("/posts/:id/comments", (req, res) => {
	let postId = parseInt(req.params.id);
	try {
		if (!postId) throw Error("Invalid post id");
		let comments = readJson(commentsFilePath);
		let data = req.body;
		data.postId = postId;
		data.id = comments.length + 1;
		comments.push(data);
		writeJson(commentsFilePath, comments);
		res.status(200).send("Comment added successfully");
	} catch (e) {
		res.status(500).send(e.message);
	}
});

// delete a comment
app.delete("/comments/:id", (req, res) => {
	try {
		if (req.headers["x-user"] !== "admin") throw Error("Do not have permissions for this action");
		let commentId = parseInt(req.params.id);
		if (!commentId) throw Error("Invalid comment ID");
		let comments = readJson(commentsFilePath);
		let commentIndex = comments.findIndex((c) => c.id == commentId);
		if (commentIndex < 0) throw Error("Invalid comment ID");

		comments.splice(commentIndex, 1);
		writeJson(commentsFilePath, comments);
		res.status(200).send("Comment deleted successfully");
	} catch (e) {
		res.status(500).send(e.message);
	}
});

app.get("/stats", (req, res) => {
	try {
		let posts = readJson(postsFilePath);
		let comments = readJson(commentsFilePath);
		res.status(200).json({ comments: `Total of ${comments.length} comments`, posts: `Total of ${posts.length} posts` });
	} catch (e) {
		res.status(500).send(e.message);
	}
});

// start the server
const PORT = 3000;
app.listen(PORT, () => {
	console.log(`Serveur lancé sur http://localhost:${PORT}`);
});
