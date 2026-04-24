document.addEventListener('DOMContentLoaded', () => {
    const inputArea = document.getElementById('nodeInput');
    const loadExampleBtn = document.getElementById('loadExampleBtn');
    const submitBtn = document.getElementById('submitBtn');
    const submitText = document.getElementById('submitText');
    const loadingSpinner = document.getElementById('loadingSpinner');
    
    const errorBanner = document.getElementById('errorBanner');
    const errorText = document.getElementById('errorText');
    const resultsContainer = document.getElementById('resultsContainer');

    const exampleData = [
        "A->B", "A->C", "B->D", "C->E", "E->F",
        "X->Y", "Y->Z", "Z->X",
        "P->Q", "Q->R",
        "G->H", "G->H", "G->I",
        "hello", "1->2", "A->"
    ];

    loadExampleBtn.addEventListener('click', () => {
        inputArea.value = JSON.stringify(exampleData, null, 2);
    });

    submitBtn.addEventListener('click', async () => {
        errorBanner.classList.add('hidden');
        resultsContainer.classList.add('hidden');
        
        let parsedData;
        try {
            parsedData = JSON.parse(inputArea.value);
            if (!Array.isArray(parsedData)) throw new Error("Input must be a JSON array of strings.");
        } catch (e) {
            showError("Invalid JSON: " + e.message);
            return;
        }

        setLoading(true);

        try {
            // Note: Update URL if deploying frontend and backend separately
            const response = await fetch('/bfhl', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ data: parsedData })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Server responded with an error.");
            }

            renderResults(result);
        } catch (error) {
            showError("Failed to fetch API: " + error.message);
        } finally {
            setLoading(false);
        }
    });

    function setLoading(isLoading) {
        if (isLoading) {
            submitBtn.disabled = true;
            submitText.textContent = "Processing...";
            loadingSpinner.classList.remove('hidden');
        } else {
            submitBtn.disabled = false;
            submitText.textContent = "Analyze Graph";
            loadingSpinner.classList.add('hidden');
        }
    }

    function showError(msg) {
        errorText.textContent = msg;
        errorBanner.classList.remove('hidden');
    }

    function renderResults(data) {
        // Update stats
        document.getElementById('statTrees').textContent = data.summary.total_trees;
        document.getElementById('statCycles').textContent = data.summary.total_cycles;
        document.getElementById('statLargest').textContent = data.summary.largest_tree_root || "None";

        // Update Invalid / Duplicates
        renderBadges('invalidList', data.invalid_entries, 'bg-rose-500/20 text-rose-300 border-rose-500/30');
        renderBadges('duplicateList', data.duplicate_edges, 'bg-amber-500/20 text-amber-300 border-amber-500/30');

        // Update Hierarchies
        const grid = document.getElementById('hierarchiesGrid');
        grid.innerHTML = '';
        data.hierarchies.forEach(h => {
            grid.appendChild(createHierarchyCard(h));
        });

        // Show raw JSON
        document.getElementById('rawResponse').textContent = JSON.stringify(data, null, 2);

        resultsContainer.classList.remove('hidden');
    }

    function renderBadges(containerId, items, colorClasses) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';
        if (!items || items.length === 0) {
            container.innerHTML = '<span class="text-slate-500 italic">None</span>';
            return;
        }
        items.forEach(item => {
            const span = document.createElement('span');
            span.className = `px-2.5 py-1 rounded-md border text-xs font-mono ${colorClasses}`;
            span.textContent = item;
            container.appendChild(span);
        });
    }

    function createHierarchyCard(h) {
        const card = document.createElement('div');
        card.className = "bg-slate-800/50 rounded-xl p-5 border border-slate-700 relative overflow-hidden group hover:border-indigo-500/50 transition-colors";
        
        // Background glow
        const glow = document.createElement('div');
        glow.className = "absolute -inset-1 bg-gradient-to-br from-indigo-500/20 to-blue-500/20 blur opacity-0 group-hover:opacity-100 transition-opacity -z-10";
        card.appendChild(glow);

        const header = document.createElement('div');
        header.className = "flex justify-between items-start mb-4 pb-3 border-b border-slate-700/50";
        
        let typeBadge = h.has_cycle 
            ? `<span class="px-2 py-0.5 rounded text-xs font-semibold bg-rose-500/20 text-rose-400">Cyclic</span>`
            : `<span class="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-500/20 text-emerald-400">Tree (Depth: ${h.depth})</span>`;
            
        header.innerHTML = `
            <div class="flex items-center space-x-3">
                <div class="h-8 w-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-white shadow-inner">
                    ${h.root}
                </div>
                ${typeBadge}
            </div>
        `;
        card.appendChild(header);

        const treeContainer = document.createElement('div');
        treeContainer.className = "font-mono text-sm pl-2";
        
        if (h.has_cycle || Object.keys(h.tree).length === 0) {
            treeContainer.innerHTML = `<span class="text-slate-500 italic">No structured tree (Cycle detected)</span>`;
        } else {
            // Render the tree recursively
            treeContainer.appendChild(renderTreeObj(h.tree));
        }

        card.appendChild(treeContainer);
        return card;
    }

    function renderTreeObj(obj) {
        const ul = document.createElement('div');
        ul.className = "pl-2";
        for (const [key, val] of Object.entries(obj)) {
            const li = document.createElement('div');
            li.className = "tree-node flex flex-col";
            
            const nodeLabel = document.createElement('span');
            nodeLabel.className = "inline-block bg-slate-700/50 border border-slate-600 rounded px-2 py-0.5 text-indigo-300 mb-1 w-max";
            nodeLabel.textContent = key;
            li.appendChild(nodeLabel);
            
            if (val && Object.keys(val).length > 0) {
                li.appendChild(renderTreeObj(val));
            }
            ul.appendChild(li);
        }
        return ul;
    }
});
