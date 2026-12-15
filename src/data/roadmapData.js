// Complete 120-question 6-month roadmap + Java Backend / SDE II Question Bank
import { SDE2_SECTIONS, SDE2_PREP_GUIDE } from './sde2QuestionBank';

export { SDE2_PREP_GUIDE };

const CORE_6MONTH_SECTIONS = [
  {
    id: 'month-1',
    title: 'Month 1 – Arrays, Strings & Hashing',
    subtitle: 'Foundation Month',
    objective: 'Become comfortable with arrays, strings, HashMap, HashSet and basic problem-solving patterns.',
    patterns: ['HashMap / HashSet', 'Frequency Counting', 'Prefix Sum', "Kadane's Algorithm", 'Basic String Manipulation'],
    javaFocus: 'ArrayList vs arrays, HashMap, HashSet, StringBuilder, Character frequency arrays.',
    isCustom: false,
    questions: [
      { id: 'm1-1', num: 1, title: 'Two Sum', difficulty: 'Easy', lcSlug: 'two-sum' },
      { id: 'm1-2', num: 2, title: 'Contains Duplicate', difficulty: 'Easy', lcSlug: 'contains-duplicate' },
      { id: 'm1-3', num: 3, title: 'Valid Anagram', difficulty: 'Easy', lcSlug: 'valid-anagram' },
      { id: 'm1-4', num: 4, title: 'Best Time to Buy and Sell Stock', difficulty: 'Easy', lcSlug: 'best-time-to-buy-and-sell-stock' },
      { id: 'm1-5', num: 5, title: 'Maximum Subarray', difficulty: 'Medium', lcSlug: 'maximum-subarray' },
      { id: 'm1-6', num: 6, title: 'Majority Element', difficulty: 'Easy', lcSlug: 'majority-element' },
      { id: 'm1-7', num: 7, title: 'Move Zeroes', difficulty: 'Easy', lcSlug: 'move-zeroes' },
      { id: 'm1-8', num: 8, title: 'Remove Duplicates from Sorted Array', difficulty: 'Easy', lcSlug: 'remove-duplicates-from-sorted-array' },
      { id: 'm1-9', num: 9, title: 'Missing Number', difficulty: 'Easy', lcSlug: 'missing-number' },
      { id: 'm1-10', num: 10, title: 'Rotate Array', difficulty: 'Medium', lcSlug: 'rotate-array' },
      { id: 'm1-11', num: 11, title: 'Product of Array Except Self', difficulty: 'Medium', lcSlug: 'product-of-array-except-self' },
      { id: 'm1-12', num: 12, title: 'Group Anagrams', difficulty: 'Medium', lcSlug: 'group-anagrams' },
      { id: 'm1-13', num: 13, title: 'Top K Frequent Elements', difficulty: 'Medium', lcSlug: 'top-k-frequent-elements' },
      { id: 'm1-14', num: 14, title: 'Longest Consecutive Sequence', difficulty: 'Medium', lcSlug: 'longest-consecutive-sequence' },
      { id: 'm1-15', num: 15, title: 'Subarray Sum Equals K', difficulty: 'Medium', lcSlug: 'subarray-sum-equals-k' },
      { id: 'm1-16', num: 16, title: 'Valid Palindrome', difficulty: 'Easy', lcSlug: 'valid-palindrome' },
      { id: 'm1-17', num: 17, title: 'Longest Common Prefix', difficulty: 'Easy', lcSlug: 'longest-common-prefix' },
      { id: 'm1-18', num: 18, title: 'Reverse Words in a String', difficulty: 'Medium', lcSlug: 'reverse-words-in-a-string' },
      { id: 'm1-19', num: 19, title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', lcSlug: 'longest-substring-without-repeating-characters' },
      { id: 'm1-20', num: 20, title: 'Minimum Window Substring', difficulty: 'Hard', lcSlug: 'minimum-window-substring' },
    ]
  },
  {
    id: 'month-2',
    title: 'Month 2 – Two Pointers, Sliding Window & Binary Search',
    subtitle: 'Interview Optimization Patterns',
    objective: 'Learn how to optimize brute-force solutions using pointers, windows, and search space reduction.',
    patterns: ['Fast & Slow Pointers', 'Opposite-Direction Pointers', 'Fixed & Variable Sliding Window', 'Lower / Upper Bound', 'Binary Search on Answer'],
    javaFocus: 'Arrays.sort(), two-index bounds, overflow-safe mid = low + (high - low) / 2.',
    isCustom: false,
    questions: [
      { id: 'm2-1', num: 1, title: 'Two Sum II', difficulty: 'Medium', lcSlug: 'two-sum-ii-input-array-is-sorted' },
      { id: 'm2-2', num: 2, title: '3Sum', difficulty: 'Medium', lcSlug: '3sum' },
      { id: 'm2-3', num: 3, title: 'Container With Most Water', difficulty: 'Medium', lcSlug: 'container-with-most-water' },
      { id: 'm2-4', num: 4, title: 'Trapping Rain Water', difficulty: 'Hard', lcSlug: 'trapping-rain-water' },
      { id: 'm2-5', num: 5, title: 'Remove Duplicates from Sorted Array II', difficulty: 'Medium', lcSlug: 'remove-duplicates-from-sorted-array-ii' },
      { id: 'm2-6', num: 6, title: 'Squares of a Sorted Array', difficulty: 'Easy', lcSlug: 'squares-of-a-sorted-array' },
      { id: 'm2-7', num: 7, title: '4Sum', difficulty: 'Medium', lcSlug: '4sum' },
      { id: 'm2-8', num: 8, title: 'Permutation in String', difficulty: 'Medium', lcSlug: 'permutation-in-string' },
      { id: 'm2-9', num: 9, title: 'Longest Repeating Character Replacement', difficulty: 'Medium', lcSlug: 'longest-repeating-character-replacement' },
      { id: 'm2-10', num: 10, title: 'Find All Anagrams in a String', difficulty: 'Medium', lcSlug: 'find-all-anagrams-in-a-string' },
      { id: 'm2-11', num: 11, title: 'Maximum Average Subarray I', difficulty: 'Easy', lcSlug: 'maximum-average-subarray-i' },
      { id: 'm2-12', num: 12, title: 'Binary Search', difficulty: 'Easy', lcSlug: 'binary-search' },
      { id: 'm2-13', num: 13, title: 'Search in Rotated Sorted Array', difficulty: 'Medium', lcSlug: 'search-in-rotated-sorted-array' },
      { id: 'm2-14', num: 14, title: 'Find Minimum in Rotated Sorted Array', difficulty: 'Medium', lcSlug: 'find-minimum-in-rotated-sorted-array' },
      { id: 'm2-15', num: 15, title: 'Search a 2D Matrix', difficulty: 'Medium', lcSlug: 'search-a-2d-matrix' },
      { id: 'm2-16', num: 16, title: 'Find First and Last Position of Element', difficulty: 'Medium', lcSlug: 'find-first-and-last-position-of-element-in-sorted-array' },
      { id: 'm2-17', num: 17, title: 'Koko Eating Bananas', difficulty: 'Medium', lcSlug: 'koko-eating-bananas' },
      { id: 'm2-18', num: 18, title: 'Search Insert Position', difficulty: 'Easy', lcSlug: 'search-insert-position' },
      { id: 'm2-19', num: 19, title: 'Median of Two Sorted Arrays', difficulty: 'Hard', lcSlug: 'median-of-two-sorted-arrays' },
      { id: 'm2-20', num: 20, title: 'Capacity To Ship Packages Within D Days', difficulty: 'Medium', lcSlug: 'capacity-to-ship-packages-within-d-days' },
    ]
  },
  {
    id: 'month-3',
    title: 'Month 3 – Linked Lists, Stacks, Queues & Recursion',
    subtitle: 'Pointers & Backtracking',
    objective: 'Master pointer manipulation, monotonic stacks, LRU design, and recursive backtracking.',
    patterns: ['Fast & Slow Pointers', 'Reversal & Dummy Nodes', 'Monotonic Stack', 'Expression Evaluation', 'Recursion Trees & Backtracking'],
    javaFocus: 'Custom ListNode, ArrayDeque (prefer over legacy Stack), LinkedHashMap / Doubly Linked List.',
    isCustom: false,
    questions: [
      { id: 'm3-1', num: 1, title: 'Reverse Linked List', difficulty: 'Easy', lcSlug: 'reverse-linked-list' },
      { id: 'm3-2', num: 2, title: 'Merge Two Sorted Lists', difficulty: 'Easy', lcSlug: 'merge-two-sorted-lists' },
      { id: 'm3-3', num: 3, title: 'Linked List Cycle', difficulty: 'Easy', lcSlug: 'linked-list-cycle' },
      { id: 'm3-4', num: 4, title: 'Middle of the Linked List', difficulty: 'Easy', lcSlug: 'middle-of-the-linked-list' },
      { id: 'm3-5', num: 5, title: 'Remove Nth Node From End', difficulty: 'Medium', lcSlug: 'remove-nth-node-from-end-of-list' },
      { id: 'm3-6', num: 6, title: 'Add Two Numbers', difficulty: 'Medium', lcSlug: 'add-two-numbers' },
      { id: 'm3-7', num: 7, title: 'Reorder List', difficulty: 'Medium', lcSlug: 'reorder-list' },
      { id: 'm3-8', num: 8, title: 'Copy List with Random Pointer', difficulty: 'Medium', lcSlug: 'copy-list-with-random-pointer' },
      { id: 'm3-9', num: 9, title: 'LRU Cache', difficulty: 'Medium', lcSlug: 'lru-cache' },
      { id: 'm3-10', num: 10, title: 'Merge K Sorted Lists', difficulty: 'Hard', lcSlug: 'merge-k-sorted-lists' },
      { id: 'm3-11', num: 11, title: 'Valid Parentheses', difficulty: 'Easy', lcSlug: 'valid-parentheses' },
      { id: 'm3-12', num: 12, title: 'Min Stack', difficulty: 'Medium', lcSlug: 'min-stack' },
      { id: 'm3-13', num: 13, title: 'Daily Temperatures', difficulty: 'Medium', lcSlug: 'daily-temperatures' },
      { id: 'm3-14', num: 14, title: 'Evaluate Reverse Polish Notation', difficulty: 'Medium', lcSlug: 'evaluate-reverse-polish-notation' },
      { id: 'm3-15', num: 15, title: 'Largest Rectangle in Histogram', difficulty: 'Hard', lcSlug: 'largest-rectangle-in-histogram' },
      { id: 'm3-16', num: 16, title: 'Generate Parentheses', difficulty: 'Medium', lcSlug: 'generate-parentheses' },
      { id: 'm3-17', num: 17, title: 'Subsets', difficulty: 'Medium', lcSlug: 'subsets' },
      { id: 'm3-18', num: 18, title: 'Permutations', difficulty: 'Medium', lcSlug: 'permutations' },
      { id: 'm3-19', num: 19, title: 'Combination Sum', difficulty: 'Medium', lcSlug: 'combination-sum' },
      { id: 'm3-20', num: 20, title: 'Word Search', difficulty: 'Medium', lcSlug: 'word-search' },
    ]
  },
  {
    id: 'month-4',
    title: 'Month 4 – Binary Trees, BST, Heaps & Tries',
    subtitle: 'Advanced Data Structures',
    objective: 'Become comfortable with tree traversal, recursion on trees, priority queues and hierarchical structures.',
    patterns: ['DFS (Inorder, Preorder, Postorder)', 'BFS / Level Order', 'BST Properties', 'Tree Construction', 'Heap / PriorityQueue', 'Trie Prefix Tree'],
    javaFocus: 'TreeNode, Queue, Deque, PriorityQueue with custom Comparator, TrieNode arrays/maps.',
    isCustom: false,
    questions: [
      { id: 'm4-1', num: 1, title: 'Maximum Depth of Binary Tree', difficulty: 'Easy', lcSlug: 'maximum-depth-of-binary-tree' },
      { id: 'm4-2', num: 2, title: 'Invert Binary Tree', difficulty: 'Easy', lcSlug: 'invert-binary-tree' },
      { id: 'm4-3', num: 3, title: 'Same Tree', difficulty: 'Easy', lcSlug: 'same-tree' },
      { id: 'm4-4', num: 4, title: 'Diameter of Binary Tree', difficulty: 'Easy', lcSlug: 'diameter-of-binary-tree' },
      { id: 'm4-5', num: 5, title: 'Balanced Binary Tree', difficulty: 'Easy', lcSlug: 'balanced-binary-tree' },
      { id: 'm4-6', num: 6, title: 'Binary Tree Level Order Traversal', difficulty: 'Medium', lcSlug: 'binary-tree-level-order-traversal' },
      { id: 'm4-7', num: 7, title: 'Binary Tree Right Side View', difficulty: 'Medium', lcSlug: 'binary-tree-right-side-view' },
      { id: 'm4-8', num: 8, title: 'Lowest Common Ancestor of a BST', difficulty: 'Medium', lcSlug: 'lowest-common-ancestor-of-a-binary-search-tree' },
      { id: 'm4-9', num: 9, title: 'Validate Binary Search Tree', difficulty: 'Medium', lcSlug: 'validate-binary-search-tree' },
      { id: 'm4-10', num: 10, title: 'Kth Smallest Element in a BST', difficulty: 'Medium', lcSlug: 'kth-smallest-element-in-a-bst' },
      { id: 'm4-11', num: 11, title: 'Construct Binary Tree from Preorder and Inorder', difficulty: 'Medium', lcSlug: 'construct-binary-tree-from-preorder-and-inorder-traversal' },
      { id: 'm4-12', num: 12, title: 'Binary Tree Maximum Path Sum', difficulty: 'Hard', lcSlug: 'binary-tree-maximum-path-sum' },
      { id: 'm4-13', num: 13, title: 'Serialize and Deserialize Binary Tree', difficulty: 'Hard', lcSlug: 'serialize-and-deserialize-binary-tree' },
      { id: 'm4-14', num: 14, title: 'Kth Largest Element in an Array', difficulty: 'Medium', lcSlug: 'kth-largest-element-in-an-array' },
      { id: 'm4-15', num: 15, title: 'Top K Frequent Elements (Heap)', difficulty: 'Medium', lcSlug: 'top-k-frequent-elements' },
      { id: 'm4-16', num: 16, title: 'Find Median from Data Stream', difficulty: 'Hard', lcSlug: 'find-median-from-data-stream' },
      { id: 'm4-17', num: 17, title: 'K Closest Points to Origin', difficulty: 'Medium', lcSlug: 'k-closest-points-to-origin' },
      { id: 'm4-18', num: 18, title: 'Last Stone Weight', difficulty: 'Easy', lcSlug: 'last-stone-weight' },
      { id: 'm4-19', num: 19, title: 'Implement Trie', difficulty: 'Medium', lcSlug: 'implement-trie-prefix-tree' },
      { id: 'm4-20', num: 20, title: 'Design Add and Search Words', difficulty: 'Medium', lcSlug: 'design-add-and-search-words-data-structure' },
    ]
  },
  {
    id: 'month-5',
    title: 'Month 5 – Graphs, BFS, DFS & Greedy',
    subtitle: 'High-Value Interview Topics',
    objective: 'Learn how to solve problems involving networks, dependencies, connectivity and shortest paths.',
    patterns: ['Adjacency List / Matrix', 'BFS & DFS on Grids/Graphs', 'Topological Sort (Kahn’s)', "Dijkstra's Shortest Path", 'Disjoint Set Union (Union-Find)', 'Greedy Intervals'],
    javaFocus: 'List<List<Integer>> adj, int[] indegree, PriorityQueue<int[]> for Dijkstra, DSU class.',
    isCustom: false,
    questions: [
      { id: 'm5-1', num: 1, title: 'Number of Islands', difficulty: 'Medium', lcSlug: 'number-of-islands' },
      { id: 'm5-2', num: 2, title: 'Flood Fill', difficulty: 'Easy', lcSlug: 'flood-fill' },
      { id: 'm5-3', num: 3, title: 'Max Area of Island', difficulty: 'Medium', lcSlug: 'max-area-of-island' },
      { id: 'm5-4', num: 4, title: 'Clone Graph', difficulty: 'Medium', lcSlug: 'clone-graph' },
      { id: 'm5-5', num: 5, title: 'Rotting Oranges', difficulty: 'Medium', lcSlug: 'rotting-oranges' },
      { id: 'm5-6', num: 6, title: 'Course Schedule', difficulty: 'Medium', lcSlug: 'course-schedule' },
      { id: 'm5-7', num: 7, title: 'Course Schedule II', difficulty: 'Medium', lcSlug: 'course-schedule-ii' },
      { id: 'm5-8', num: 8, title: 'Number of Connected Components', difficulty: 'Medium', lcSlug: 'number-of-connected-components-in-an-undirected-graph' },
      { id: 'm5-9', num: 9, title: 'Redundant Connection', difficulty: 'Medium', lcSlug: 'redundant-connection' },
      { id: 'm5-10', num: 10, title: 'Pacific Atlantic Water Flow', difficulty: 'Medium', lcSlug: 'pacific-atlantic-water-flow' },
      { id: 'm5-11', num: 11, title: 'Word Ladder', difficulty: 'Hard', lcSlug: 'word-ladder' },
      { id: 'm5-12', num: 12, title: 'Network Delay Time', difficulty: 'Medium', lcSlug: 'network-delay-time' },
      { id: 'm5-13', num: 13, title: 'Cheapest Flights Within K Stops', difficulty: 'Medium', lcSlug: 'cheapest-flights-within-k-stops' },
      { id: 'm5-14', num: 14, title: 'Min Cost to Connect All Points', difficulty: 'Medium', lcSlug: 'min-cost-to-connect-all-points' },
      { id: 'm5-15', num: 15, title: 'Accounts Merge', difficulty: 'Medium', lcSlug: 'accounts-merge' },
      { id: 'm5-16', num: 16, title: 'Jump Game', difficulty: 'Medium', lcSlug: 'jump-game' },
      { id: 'm5-17', num: 17, title: 'Jump Game II', difficulty: 'Medium', lcSlug: 'jump-game-ii' },
      { id: 'm5-18', num: 18, title: 'Merge Intervals', difficulty: 'Medium', lcSlug: 'merge-intervals' },
      { id: 'm5-19', num: 19, title: 'Non-overlapping Intervals', difficulty: 'Medium', lcSlug: 'non-overlapping-intervals' },
      { id: 'm5-20', num: 20, title: 'Task Scheduler', difficulty: 'Medium', lcSlug: 'task-scheduler' },
    ]
  },
  {
    id: 'month-6',
    title: 'Month 6 – Dynamic Programming & Advanced Problem Solving',
    subtitle: 'Interview Readiness',
    objective: 'Recognize overlapping subproblems, optimal substructure, state transitions and space optimization.',
    patterns: ['Recursion to Memoization', 'Memoization to Tabulation', '1D DP & 2D Grid DP', '0/1 & Unbounded Knapsack', 'Subsequence & String DP', 'Space Optimization'],
    javaFocus: 'Integer[][] memo, int[] dp tabulation, Arrays.fill(), rolling variable optimization.',
    isCustom: false,
    questions: [
      { id: 'm6-1', num: 1, title: 'Climbing Stairs', difficulty: 'Easy', lcSlug: 'climbing-stairs' },
      { id: 'm6-2', num: 2, title: 'Min Cost Climbing Stairs', difficulty: 'Easy', lcSlug: 'min-cost-climbing-stairs' },
      { id: 'm6-3', num: 3, title: 'House Robber', difficulty: 'Medium', lcSlug: 'house-robber' },
      { id: 'm6-4', num: 4, title: 'House Robber II', difficulty: 'Medium', lcSlug: 'house-robber-ii' },
      { id: 'm6-5', num: 5, title: 'Coin Change', difficulty: 'Medium', lcSlug: 'coin-change' },
      { id: 'm6-6', num: 6, title: 'Coin Change II', difficulty: 'Medium', lcSlug: 'coin-change-ii' },
      { id: 'm6-7', num: 7, title: 'Longest Increasing Subsequence', difficulty: 'Medium', lcSlug: 'longest-increasing-subsequence' },
      { id: 'm6-8', num: 8, title: 'Longest Common Subsequence', difficulty: 'Medium', lcSlug: 'longest-common-subsequence' },
      { id: 'm6-9', num: 9, title: 'Unique Paths', difficulty: 'Medium', lcSlug: 'unique-paths' },
      { id: 'm6-10', num: 10, title: 'Unique Paths II', difficulty: 'Medium', lcSlug: 'unique-paths-ii' },
      { id: 'm6-11', num: 11, title: 'Decode Ways', difficulty: 'Medium', lcSlug: 'decode-ways' },
      { id: 'm6-12', num: 12, title: 'Word Break', difficulty: 'Medium', lcSlug: 'word-break' },
      { id: 'm6-13', num: 13, title: 'Partition Equal Subset Sum', difficulty: 'Medium', lcSlug: 'partition-equal-subset-sum' },
      { id: 'm6-14', num: 14, title: 'Target Sum', difficulty: 'Medium', lcSlug: 'target-sum' },
      { id: 'm6-15', num: 15, title: 'Edit Distance', difficulty: 'Hard', lcSlug: 'edit-distance' },
      { id: 'm6-16', num: 16, title: 'Maximum Product Subarray', difficulty: 'Medium', lcSlug: 'maximum-product-subarray' },
      { id: 'm6-17', num: 17, title: 'Palindromic Substrings', difficulty: 'Medium', lcSlug: 'palindromic-substrings' },
      { id: 'm6-18', num: 18, title: 'Longest Palindromic Substring', difficulty: 'Medium', lcSlug: 'longest-palindromic-substring' },
      { id: 'm6-19', num: 19, title: 'Jump Game (DP/Greedy Review)', difficulty: 'Medium', lcSlug: 'jump-game' },
      { id: 'm6-20', num: 20, title: 'Maximum Subarray (Kadane DP)', difficulty: 'Medium', lcSlug: 'maximum-subarray' },
    ]
  }
];

export const INITIAL_SECTIONS = [...CORE_6MONTH_SECTIONS, ...SDE2_SECTIONS];

export const WEEKLY_SCHEDULE = [
  { day: 'Monday', task: '2 Easy + 1 Medium', focus: 'New pattern warm-up' },
  { day: 'Tuesday', task: '2 Medium', focus: 'Core implementation in Java 17' },
  { day: 'Wednesday', task: '2 Medium', focus: 'Dry-run & edge cases' },
  { day: 'Thursday', task: '1 Easy + 2 Medium', focus: 'Speed & optimization' },
  { day: 'Friday', task: 'Revise 2 Solved Qs', focus: 'Spaced repetition (2-day / 7-day)' },
  { day: 'Saturday', task: '1 Medium + 1 Hard', focus: 'Stretch pattern recognition' },
  { day: 'Sunday', task: 'Timed Mock + Notes', focus: '45-min interview simulation' }
];

export const FIVE_STEP_METHOD = [
  { step: '1. Understand the Problem', desc: 'Write down exact inputs, outputs, constraints (N <= 10^5 implies O(N) or O(N log N)), and edge cases.' },
  { step: '2. Think of Brute Force', desc: 'Verbally state the naive O(N^2) or exponential approach first so you have a working baseline.' },
  { step: '3. Optimize with Patterns', desc: 'Identify bottlenecks: repeated lookups -> HashMap; sorted array -> Binary Search/Two Pointers; overlapping subproblems -> DP.' },
  { step: '4. Code Cleanly in Java 17', desc: 'Use ArrayDeque, PriorityQueue, HashMap, meaningful variable names, and modular helper methods without copying.' },
  { step: '5. Explain Complexity & Edge Cases', desc: 'State Time Complexity, Auxiliary Space Complexity, and test empty/single-element/overflow inputs.' }
];

export const ACCENT_PRESETS = [
  { name: 'Saffron Orange', hex: '#f97316' },
  { name: 'Electric Cyan', hex: '#06b6d4' },
  { name: 'Emerald Code', hex: '#10b981' },
  { name: 'Royal Indigo', hex: '#6366f1' },
  { name: 'Crimson Rose', hex: '#f43f5e' },
  { name: 'Amber Gold', hex: '#eab308' }
];

export const AI_SECTION_PRESETS = [
  {
    label: 'Core Java & Collections',
    prompt: 'Core Java 17, JVM Internals, Multithreading, CompletableFuture, Streams & Collections Framework'
  },
  {
    label: 'Spring Boot & Microservices',
    prompt: 'Spring Boot 3, Spring Security JWT, JPA/Hibernate Optimization, Microservices & Circuit Breakers'
  },
  {
    label: 'System Design & SQL',
    prompt: 'Backend High-Level & Low-Level System Design, Database Indexing, ACID, Sharding & Caching'
  },
  {
    label: 'Kafka, Redis & Docker',
    prompt: 'Apache Kafka Event-Driven Architecture, Redis Caching Strategies, Docker & Kubernetes for Java Devs'
  }
];

export const PRACTICE_SITES = [
  { name: 'LeetCode', url: 'https://leetcode.com/problemset/' },
  { name: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/explore' },
  { name: 'Code360', url: 'https://www.naukri.com/code360/problems' },
  { name: 'NeetCode Roadmap', url: 'https://neetcode.io/roadmap' },
  { name: 'Striver A2Z', url: 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/' },
  { name: 'Top Interview 150', url: 'https://leetcode.com/studyplan/top-interview-150/' },
  { name: 'Love Babbar Sheet', url: 'https://www.geeksforgeeks.org/dsa-sheet-by-love-babbar/' },
  { name: 'HackerRank Algorithms', url: 'https://www.hackerrank.com/domains/algorithms' }
];

export const DEFAULT_PROFILE = {
  name: 'Future Java Backend Dev',
  targetLpa: '₹12–18 LPA',
  designation: 'Java Backend Engineer',
  age: '23',
  experience: '1.5 Years'
};

export const DEFAULT_THEME = {
  base: 'light',
  accent: '#f97316',
  density: 'cozy',
  reduceMotion: false
};

export const DEFAULT_AI_CONFIG = {
  provider: 'gemini',
  apiKey: '',
  model: 'gemini-3.8-flash',
  persistKey: false
};
