import { api } from "@hboictcloud/api";
import * as express from "express";
import { Request, Response } from "express";
import { Post } from "../models/Post";

// Create a new router instance
const postRouter: express.Router = express.Router();

// Route to get all posts
postRouter.get("/posts", async (req: Request, res: Response) => {
    try {
        const posts: Post[] = await Post.getAllPosts();
        if (posts.length === 0) {
            return res.status(404).json({ message: "No posts found." });
        }
        return res.status(200).json(posts);
    }
    catch (error) {
        console.error("Error fetching posts:", error);
        return res.status(500).json({ message: "An error occurred while retrieving posts." });
    }
});

// Route to get a specific post by ID
postRouter.get("/posts/:id", async (req: Request, res: Response) => {
    try {
        const postId: number = parseInt(req.params.id, 10);
        if (isNaN(postId)) {
            return res.status(400).json({ message: "Invalid post ID." });
        }

        const post: Post | null = await Post.getPostById(postId);
        if (!post) {
            return res.status(404).json({ message: "Post not found." });
        }
        return res.status(200).json(post);
    }
    catch (error) {
        console.error("Error fetching post:", error);
        return res.status(500).json({ message: "An error occurred while retrieving the post." });
    }
});

// Route to create a new post
postRouter.post("/posts", async (req: Request, res: Response) => {
    try {
        const { userId, title, description }: { userId: number; title: string; description: string } = req.body as { userId: number; title: string; description: string };
        if (!userId || !title || !description) {
            return res.status(400).json({ message: "Missing required fields." });
        }

        const newPost: Post = new Post(0, userId, new Date().toISOString(), title, description);
        const success: boolean = await newPost.create();
        if (success) {
            return res.status(201).json(newPost);
        }
        else {
            return res.status(500).json({ message: "Failed to create post." });
        }
    }
    catch (error) {
        console.error("Error creating post:", error);
        return res.status(500).json({ message: "An error occurred while creating the post." });
    }
});

// Route to update a post
postRouter.put("/posts/:id", async (req: Request, res: Response) => {
    try {
        const postId: number = parseInt(req.params.id, 10);
        if (isNaN(postId)) {
            return res.status(400).json({ message: "Invalid post ID." });
        }

        const { title, description }: { title: string; description: string } = req.body as { title: string; description: string };
        if (!title || !description) {
            return res.status(400).json({ message: "Missing required fields." });
        }

        const post: Post | null = await Post.getPostById(postId);
        if (!post) {
            return res.status(404).json({ message: "Post not found." });
        }

        post.title = title;
        post.description = description;
        const success: boolean = await post.update();
        if (success) {
            return res.status(200).json(post);
        }
        else {
            return res.status(500).json({ message: "Failed to update post." });
        }
    }
    catch (error) {
        console.error("Error updating post:", error);
        return res.status(500).json({ message: "An error occurred while updating the post." });
    }
});

// Route to delete a post
postRouter.delete("/posts/:id", async (req: Request, res: Response) => {
    try {
        const postId: number = parseInt(req.params.id, 10);
        if (isNaN(postId)) {
            return res.status(400).json({ message: "Invalid post ID." });
        }

        const post: Post | null = await Post.getPostById(postId);
        if (!post) {
            return res.status(404).json({ message: "Post not found." });
        }

        const success: boolean = await post.delete();
        if (success) {
            return res.status(200).json({ message: "Post deleted successfully." });
        }
        else {
            return res.status(500).json({ message: "Failed to delete post." });
        }
    }
    catch (error) {
        console.error("Error deleting post:", error);
        return res.status(500).json({ message: "An error occurred while deleting the post." });
    }
});

export default postRouter;
