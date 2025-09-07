class TreeNode {
    constructor(value) {
        this.value = value;
        this.left = null;
        this.right = null;
        this.x = 0;
        this.y = 0;
        this.visited = false;
    }
}

class Tree {
    constructor() {
        this.root = null;
        this.canvas = document.getElementById('treeCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.selectedNode = null;
        this.nodeRadius = 25;
        this.levelHeight = 80;
    }

    setRoot(value) {
        if (!value) return false;
        this.root = new TreeNode(value);
        this.selectedNode = this.root;
        this.updateNodeSelector();
        this.calculatePositions();
        this.draw();
        return true;
    }

    addChild(value, isLeft) {
        if (!value || !this.selectedNode) return false;
        const newNode = new TreeNode(value);
        if (isLeft) {
            if (this.selectedNode.left) return false;
            this.selectedNode.left = newNode;
        } else {
            if (this.selectedNode.right) return false;
            this.selectedNode.right = newNode;
        }
        this.updateNodeSelector();
        this.calculatePositions();
        this.draw();
        return true;
    }

    updateNodeSelector() {
        const select = document.getElementById('selectNode');
        select.innerHTML = '<option value="">Select Parent Node</option>';
        if (this.root) this.addNodeToSelector(this.root, select);
    }

    addNodeToSelector(node, select) {
        if (!node) return;
        const option = document.createElement('option');
        option.value = node.value;
        option.textContent = node.value;
        select.appendChild(option);
        this.addNodeToSelector(node.left, select);
        this.addNodeToSelector(node.right, select);
    }

    selectNodeByValue(value) {
        this.selectedNode = this.findNode(this.root, value);
    }

    findNode(node, value) {
        if (!node) return null;
        if (node.value === value) return node;
        return this.findNode(node.left, value) || this.findNode(node.right, value);
    }

    calculatePositions() {
        if (!this.root) return;
        const startX = this.canvas.width / 2;
        const startY = 50;
        this.setNodePosition(this.root, startX, startY, this.canvas.width / 4);
    }

    setNodePosition(node, x, y, offset) {
        if (!node) return;
        node.x = x;
        node.y = y;
        if (node.left) this.setNodePosition(node.left, x - offset, y + this.levelHeight, offset / 2);
        if (node.right) this.setNodePosition(node.right, x + offset, y + this.levelHeight, offset / 2);
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        if (this.root) {
            this.drawConnections(this.root);
            this.drawNodes(this.root);
        }
    }

    drawConnections(node) {
        if (!node) return;
        this.ctx.strokeStyle = '#aaa';
        this.ctx.lineWidth = 2;
        if (node.left) {
            this.ctx.beginPath();
            this.ctx.moveTo(node.x, node.y);
            this.ctx.lineTo(node.left.x, node.left.y);
            this.ctx.stroke();
            this.drawConnections(node.left);
        }
        if (node.right) {
            this.ctx.beginPath();
            this.ctx.moveTo(node.x, node.y);
            this.ctx.lineTo(node.right.x, node.right.y);
            this.ctx.stroke();
            this.drawConnections(node.right);
        }
    }

    drawNodes(node) {
        if (!node) return;

        // Circle
        this.ctx.beginPath();
        this.ctx.arc(node.x, node.y, this.nodeRadius, 0, 2 * Math.PI);

        if (node === this.root && !node.visited) {
    this.ctx.fillStyle = '#e89eb8'; // root
} else if (node.visited) {
    this.ctx.fillStyle = '#A6304A'; // visited
} else {
    this.ctx.fillStyle = '#e89eb8'; // children
}

        this.ctx.fill();
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        // Text
        this.ctx.fillStyle = 'black';
        this.ctx.font = 'bold 16px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(node.value, node.x, node.y);

        if (node === this.selectedNode) {
            this.ctx.strokeStyle = '#007bff';
            this.ctx.lineWidth = 4;
            this.ctx.stroke();
        }

        this.drawNodes(node.left);
        this.drawNodes(node.right);
    }

    // Traversals
    preorderTraversal() {
        const result = [];
        this.resetVisited();
        this.preorder(this.root, result);
        return result;
    }
    preorder(node, result) {
        if (!node) return;
        result.push(node.value);
        node.visited = true;
        this.preorder(node.left, result);
        this.preorder(node.right, result);
    }

    inorderTraversal() {
        const result = [];
        this.resetVisited();
        this.inorder(this.root, result);
        return result;
    }
    inorder(node, result) {
        if (!node) return;
        this.inorder(node.left, result);
        result.push(node.value);
        node.visited = true;
        this.inorder(node.right, result);
    }

    postorderTraversal() {
        const result = [];
        this.resetVisited();
        this.postorder(this.root, result);
        return result;
    }
    postorder(node, result) {
        if (!node) return;
        this.postorder(node.left, result);
        this.postorder(node.right, result);
        result.push(node.value);
        node.visited = true;
    }

    resetVisited() {
        this.resetNodeVisited(this.root);
    }
    resetNodeVisited(node) {
        if (!node) return;
        node.visited = false;
        this.resetNodeVisited(node.left);
        this.resetNodeVisited(node.right);
    }

    clear() {
        this.root = null;
        this.selectedNode = null;
        this.updateNodeSelector();
        this.draw();
    }
}

// Tree instance
const tree = new Tree();

function setRoot() {
    const value = document.getElementById('nodeValue').value.trim().toUpperCase();
    if (!value) return alert('Please enter a value');
    if (tree.root) return alert('Root already exists! Clear the tree first.');
    if (tree.setRoot(value)) {
        document.getElementById('nodeValue').value = '';
        document.getElementById('selectNode').value = value;
    }
}

function addLeftChild() {
    const value = document.getElementById('nodeValue').value.trim().toUpperCase();
    const selectedValue = document.getElementById('selectNode').value;
    if (!value) return alert('Please enter a value');
    if (!selectedValue) return alert('Please select a parent node');
    tree.selectNodeByValue(selectedValue);
    if (tree.addChild(value, true)) {
        document.getElementById('nodeValue').value = '';
    } else alert('Cannot add left child');
}

function addRightChild() {
    const value = document.getElementById('nodeValue').value.trim().toUpperCase();
    const selectedValue = document.getElementById('selectNode').value;
    if (!value) return alert('Please enter a value');
    if (!selectedValue) return alert('Please select a parent node');
    tree.selectNodeByValue(selectedValue);
    if (tree.addChild(value, false)) {
        document.getElementById('nodeValue').value = '';
    } else alert('Cannot add right child');
}

function traverse(type) {
    if (!tree.root) return alert('Please create a tree first');
    let result = [];
    if (type === 'preorder') result = tree.preorderTraversal();
    if (type === 'inorder') result = tree.inorderTraversal();
    if (type === 'postorder') result = tree.postorderTraversal();
    document.getElementById('traversalResult').textContent = result.join(' → ');
    tree.draw();
}

function resetTraversal() {
    tree.resetVisited();
    tree.draw();
    document.getElementById('traversalResult').textContent = 'None';
}

function clearTree() {
    tree.clear();
    document.getElementById('traversalResult').textContent = 'None';
}

document.getElementById('selectNode').addEventListener('change', function() {
    if (this.value) {
        tree.selectNodeByValue(this.value);
        tree.draw();
    }
});

document.getElementById('nodeValue').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        if (!tree.root) setRoot();
        else document.getElementById('selectNode').focus();
    }
});

document.getElementById('nodeValue').addEventListener('input', function() {
    this.value = this.value.replace(/[^a-zA-Z0-9]/g, '').substring(0, 2);
});
