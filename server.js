const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

app.post('/bfhl', (req, res) => {
    const data = req.body.data;
    if (!data || !Array.isArray(data)) {
        return res.status(400).json({ error: "Invalid request format. 'data' array is required." });
    }

    const invalid_entries = [];
    const duplicate_edges = [];
    const validEdges = [];
    const seen_edges = new Set();
    const first_parent = new Map(); // Tracks the first valid parent for a child: child -> parent

    // 1. Validation and Deduplication
    for (let str of data) {
        if (typeof str !== 'string') {
            invalid_entries.push(String(str));
            continue;
        }

        const trimmed = str.trim();
        if (!/^[A-Z]->[A-Z]$/.test(trimmed) || trimmed[0] === trimmed[3]) {
            invalid_entries.push(str); // Push original or trimmed? Using original as requested by invalid entries logic
            continue;
        }

        // It's a valid format
        if (seen_edges.has(trimmed)) {
            duplicate_edges.push(trimmed);
            continue;
        }
        seen_edges.add(trimmed);

        const P = trimmed[0];
        const C = trimmed[3];

        if (first_parent.has(C)) {
            // Child already has a parent, discard this subsequent parent edge silently
            continue;
        }

        first_parent.set(C, P);
        validEdges.push([P, C]);
    }

    // 2. Component Analysis
    // We build an undirected graph to find isolated groups (components)
    const adjUndirected = new Map();
    const nodesInEdges = new Set();

    const addUndirectedEdge = (u, v) => {
        if (!adjUndirected.has(u)) adjUndirected.set(u, []);
        if (!adjUndirected.has(v)) adjUndirected.set(v, []);
        adjUndirected.get(u).push(v);
        adjUndirected.get(v).push(u);
    };

    for (let [p, c] of validEdges) {
        nodesInEdges.add(p);
        nodesInEdges.add(c);
        addUndirectedEdge(p, c);
    }

    // Find connected components
    const visited = new Set();
    const components = [];

    for (let node of nodesInEdges) {
        if (!visited.has(node)) {
            const compNodes = [];
            const queue = [node];
            visited.add(node);
            
            while (queue.length > 0) {
                const curr = queue.shift();
                compNodes.push(curr);
                
                const neighbors = adjUndirected.get(curr) || [];
                for (let neighbor of neighbors) {
                    if (!visited.has(neighbor)) {
                        visited.add(neighbor);
                        queue.push(neighbor);
                    }
                }
            }
            components.push(compNodes);
        }
    }

    // 3. Tree Construction and Depth Calculation
    const hierarchies = [];
    let total_trees = 0;
    let total_cycles = 0;
    let largest_tree_root = null;
    let max_depth = 0;

    // Build directed adjacency list for tree construction
    const adjDirected = new Map();
    for (let [p, c] of validEdges) {
        if (!adjDirected.has(p)) adjDirected.set(p, []);
        adjDirected.get(p).push(c);
    }

    const buildTree = (u) => {
        const obj = {};
        const children = adjDirected.get(u) || [];
        for (let v of children) {
            obj[v] = buildTree(v);
        }
        return obj;
    };

    const calculateDepth = (u) => {
        const children = adjDirected.get(u) || [];
        if (children.length === 0) return 1;
        let maxChildDepth = 0;
        for (let v of children) {
            maxChildDepth = Math.max(maxChildDepth, calculateDepth(v));
        }
        return 1 + maxChildDepth;
    };

    for (let compNodes of components) {
        // Find in-degrees within this component based on valid edges
        const inDegree = new Map();
        for (let node of compNodes) {
            inDegree.set(node, 0);
        }

        for (let [p, c] of validEdges) {
            if (compNodes.includes(p) && compNodes.includes(c)) {
                inDegree.set(c, (inDegree.get(c) || 0) + 1);
            }
        }

        const roots = [];
        for (let [node, degree] of inDegree.entries()) {
            if (degree === 0) {
                roots.push(node);
            }
        }

        if (roots.length === 1) {
            // Valid non-cyclic tree
            const root = roots[0];
            const treeObj = {};
            treeObj[root] = buildTree(root);
            const depth = calculateDepth(root);
            
            hierarchies.push({
                root: root,
                tree: treeObj,
                depth: depth
            });
            
            total_trees++;
            
            if (depth > max_depth) {
                max_depth = depth;
                largest_tree_root = root;
            } else if (depth === max_depth) {
                if (largest_tree_root === null || root < largest_tree_root) {
                    largest_tree_root = root;
                }
            }
        } else if (roots.length === 0) {
            // Pure cycle
            compNodes.sort();
            const root = compNodes[0];
            hierarchies.push({
                root: root,
                tree: {},
                has_cycle: true
            });
            total_cycles++;
        }
    }

    // Format Response
    const response = {
        user_id: "johndoe_17091999", // Replace with your actual user_id
        email_id: "john.doe@college.edu", // Replace with your actual email
        college_roll_number: "21CS1001", // Replace with your actual roll number
        hierarchies: hierarchies,
        invalid_entries: invalid_entries,
        duplicate_edges: duplicate_edges,
        summary: {
            total_trees: total_trees,
            total_cycles: total_cycles,
            largest_tree_root: largest_tree_root
        }
    };

    res.json(response);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
