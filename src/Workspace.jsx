
import { useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import "./Workspace.css";

function codeStorageKey(userId, problemId, lang) {
  return `codepro_code_${userId || "guest"}_${problemId}_${lang}`;
}

function langStorageKey(userId, problemId) {
  return `codepro_lang_${userId || "guest"}_${problemId}`;
}

function loadSavedLang(userId, problemId) {
  if (!problemId) return "python";
  try {
    const saved = localStorage.getItem(langStorageKey(userId, problemId));
    return saved === "python" || saved === "c" || saved === "cpp" ? saved : "python";
  } catch {
    return "python";
  }
}

function loadSavedCode(userId, problemId, lang) {
  if (!problemId) return "";
  try {
    return localStorage.getItem(codeStorageKey(userId, problemId, lang)) || "";
  } catch {
    return "";
  }
}

function saveLocalCode(userId, problemId, lang, value) {
  if (!problemId) return;
  try {
    localStorage.setItem(langStorageKey(userId, problemId), lang);
    localStorage.setItem(codeStorageKey(userId, problemId, lang), value);
  } catch {
    // Ignore storage quota errors
  }
}


const questionDetails = {
  "Find the Largest Element": {
    description: "Given an array of integers, find and return the largest element in the array.",
    input: "arr = [10, 25, 5, 40, 15]",
    output: "40",
    explanation: "40 is the largest number present in the array."

  },

  "Find the Smallest Element": {
    description: "Given an array of integers, find and return the smallest element.",
    input: "arr = [10, 25, 5, 40, 15]",
    output: "5",
    explanation: "5 is the smallest number present in the array."

  },

  "Reverse an Array": {
    description: "Given an array, reverse the order of its elements.",
    input: "arr = [1, 2, 3, 4, 5]",
    output: "[5, 4, 3, 2, 1]",
    explanation: "The first element becomes the last, and the last element becomes the first."

  },

  "Calculate Array Sum": {
    description: "Given an array of integers, calculate and return the sum of all its elements.",
    input: "arr = [10, 20, 30, 40]",
    output: "100",
    explanation: "10 + 20 + 30 + 40 = 100."

  },

  "Find the Second Largest Element": {
    description: "Given an array of integers, find the second largest distinct element. If it does not exist, return -1.",
    input: "arr = [10, 20, 5, 40, 30]",
    output: "30",
    explanation: "40 is the largest element and 30 is the second largest distinct element."

  },

  "Two Sum": {
    description: "Given an array of integers and a target value, find the indices of two different elements whose sum equals the target.",
    input: "nums = [2, 7, 11, 15], target = 9",
    output: "[0, 1]",
    explanation: "nums[0] + nums[1] = 2 + 7 = 9."

  },

  "Move Zeroes": {
    description: "Move all zeroes to the end of the array while maintaining the relative order of the non-zero elements.",
    input: "arr = [0, 1, 0, 3, 12]",
    output: "[1, 3, 12, 0, 0]",
    explanation: "All non-zero elements remain in their original order, and zeroes are moved to the end."

  },

  "Maximum Subarray Sum": {
    description: "Find the contiguous subarray with the maximum possible sum and return that sum.",
    input: "arr = [-2, 1, -3, 4, -1, 2, 1, -5, 4]",
    output: "6",
    explanation: "The subarray [4, -1, 2, 1] has the maximum sum: 4 - 1 + 2 + 1 = 6."

  },

  "Trapping Rain Water": {
    description: "Given an array representing the heights of bars, calculate how much rainwater can be trapped between them.",
    input: "height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]",
    output: "6",
    explanation: "The bars can trap a total of 6 units of rainwater between them."

  },

  "Median of Two Sorted Arrays": {
    description: "Given two sorted arrays, find the median of the combined sorted array. The solution should run in O(log(m+n)) time.",
    input: "nums1 = [1, 3], nums2 = [2]",
    output: "2.0",
    explanation: "The combined sorted array is [1, 2, 3]. Its middle element is 2."

  },

  // STRINGS - EASY
  "Reverse a String": {
    description: "Given a string, reverse the order of its characters.",
    input: 's = "hello"',
    output: '"olleh"',
    explanation: "The characters are arranged in reverse order."

  },

  "Check Palindrome String": {
    description: "Check whether a string reads the same forward and backward, ignoring case.",
    input: 's = "Madam"',
    output: "true",
    explanation: "Madam reads the same forward and backward when case is ignored."

  },

  "Count Vowels and Consonants": {
    description: "Count the vowels and consonants in a given string. Ignore spaces and non-letter characters.",
    input: 's = "Hello World"',
    output: "Vowels = 3, Consonants = 7",
    explanation: "The vowels are e, o and o. The remaining seven letters are consonants."

  },

  "Find the Length of a String": {
    description: "Find the length of a string without using a built-in length function.",
    input: 's = "CodePro"',
    output: "7",
    explanation: "The string contains seven characters."

  },

  "Convert String to Uppercase": {
    description: "Convert all lowercase English letters in a string into uppercase letters.",
    input: 's = "code pro"',
    output: '"CODE PRO"',
    explanation: "All lowercase letters are converted into uppercase letters."

  },

  // STRINGS - MEDIUM
  "Find the First Non-Repeating Character": {
    description: "Find the first character that appears only once. Return -1 if no such character exists.",
    input: 's = "swiss"',
    output: '"w"',
    explanation: "The character w is the first character that appears only once."

  },

  "Check Anagram Strings": {
    description: "Check whether two strings contain the same characters with the same frequencies, ignoring case.",
    input: 's1 = "listen", s2 = "silent"',
    output: "true",
    explanation: "Both strings contain exactly the same characters with matching frequencies."

  },

  "Longest Common Prefix": {
    description: "Find the longest prefix shared by all strings in the given array.",
    input: 'strs = ["flower", "flow", "flight"]',
    output: '"fl"',
    explanation: "All three strings start with the characters f and l."

  },

  // STRINGS - HARD
  "Longest Substring Without Repeating Characters": {
    description: "Find the length of the longest substring that contains no repeated characters.",
    input: 's = "abcabcbb"',
    output: "3",
    explanation: 'The substring "abc" has no repeating characters and has length 3.'

  },

  "Longest Palindromic Substring": {
    description: "Find the longest contiguous substring that reads the same forward and backward.",
    input: 's = "babad"',
    output: '"bab"',
    explanation: '"bab" is a longest palindromic substring. "aba" is also a valid answer.'

  },

  // LINKED LISTS - EASY
  "Create a Linked List": {
    description: "Create a singly linked list using the given array of values and return the resulting list.",
    input: "values = [10, 20, 30, 40]",
    output: "10 -> 20 -> 30 -> 40 -> NULL",
    explanation: "Each value becomes a node, and each node points to the next node. The last node points to NULL."

  },

  "Traverse a Linked List": {
    description: "Given the head of a linked list, visit every node and display its data in order.",
    input: "head = 10 -> 20 -> 30 -> NULL",
    output: "[10, 20, 30]",
    explanation: "Start from the head and follow each next pointer until NULL is reached."

  },

  "Count Nodes in a Linked List": {
    description: "Given the head of a linked list, count and return the total number of nodes.",
    input: "head = 5 -> 10 -> 15 -> 20 -> NULL",
    output: "4",
    explanation: "The linked list contains four nodes."

  },

  "Search an Element in a Linked List": {
    description: "Given a linked list and a target value, determine whether the target exists in the list.",
    input: "head = 10 -> 20 -> 30 -> 40, target = 30",
    output: "true",
    explanation: "The value 30 is present in the third node."

  },

  "Find the Middle Node": {
    description: "Find and return the middle node of a singly linked list. If there are two middle nodes, return the second one.",
    input: "head = 1 -> 2 -> 3 -> 4 -> 5",
    output: "3",
    explanation: "The third node is the middle node of the five-node list."

  },

  // LINKED LISTS - MEDIUM
  "Reverse a Linked List": {
    description: "Given the head of a singly linked list, reverse the direction of its links and return the new head.",
    input: "head = 1 -> 2 -> 3 -> 4 -> 5",
    output: "5 -> 4 -> 3 -> 2 -> 1",
    explanation: "Change each node's next pointer to point to the previous node."

  },

  "Detect a Cycle in a Linked List": {
    description: "Determine whether a linked list contains a cycle, where a node points back to an earlier node.",
    input: "head = 1 -> 2 -> 3 -> 4, where node 4 points to node 2",
    output: "true",
    explanation: "The last node points back to node 2, forming a cycle."

  },

  "Remove Duplicates from a Sorted Linked List": {
    description: "Given a sorted linked list, remove duplicate values so that each value appears only once.",
    input: "head = 1 -> 1 -> 2 -> 3 -> 3",
    output: "1 -> 2 -> 3",
    explanation: "Repeated occurrences of 1 and 3 are removed."

  },

  // LINKED LISTS - HARD
  "Merge K Sorted Linked Lists": {
    description: "Given an array of k sorted linked lists, merge them into one sorted linked list.",
    input: "lists = [[1,4,5], [1,3,4], [2,6]]",
    output: "[1,1,2,3,4,4,5,6]",
    explanation: "All nodes are combined and arranged in ascending order."

  },

  "Reverse Nodes in Groups of K": {
    description: "Given a linked list and an integer k, reverse the nodes in groups of k. Leave any remaining group smaller than k unchanged.",
    input: "head = 1 -> 2 -> 3 -> 4 -> 5, k = 2",
    output: "2 -> 1 -> 4 -> 3 -> 5",
    explanation: "The first two nodes and the next two nodes are reversed. The remaining node stays unchanged."

  },

  // STACKS AND QUEUES - EASY
  "Implement a Stack": {
    description: "Implement a stack that supports push, pop, and peek operations. A stack follows the Last In, First Out (LIFO) principle.",
    input: "push(10), push(20), push(30), pop(), peek()",
    output: "Popped: 30, Top: 20",
    explanation: "The last inserted element, 30, is removed first. The new top element is 20."

  },

  "Implement a Queue": {
    description: "Implement a queue that supports enqueue, dequeue, and front operations. A queue follows the First In, First Out (FIFO) principle.",
    input: "enqueue(10), enqueue(20), enqueue(30), dequeue(), front()",
    output: "Removed: 10, Front: 20",
    explanation: "The first inserted element, 10, is removed first. The next element is 20."

  },

  "Reverse a String Using Stack": {
    description: "Given a string, use a stack to reverse the order of its characters.",
    input: 's = "hello"',
    output: '"olleh"',
    explanation: "A stack removes characters in reverse order of insertion."

  },

  "Implement Queue Using Two Stacks": {
    description: "Implement a queue using two stacks while supporting enqueue and dequeue operations.",
    input: "enqueue(1), enqueue(2), enqueue(3), dequeue()",
    output: "1",
    explanation: "The two stacks are used to maintain the FIFO order of the queue."

  },

  "Implement Stack Using Two Queues": {
    description: "Implement a stack using two queues while supporting push, pop, and top operations.",
    input: "push(10), push(20), push(30), pop(), top()",
    output: "Popped: 30, Top: 20",
    explanation: "The queues are arranged so that the most recently inserted element is removed first."

  },

  // STACKS AND QUEUES - MEDIUM
  "Valid Parentheses": {
    description: "Given a string containing brackets, determine whether every opening bracket has a matching closing bracket in the correct order.",
    input: 's = "({[]})"',
    output: "true",
    explanation: "All brackets are correctly matched and nested."

  },

  "Next Greater Element": {
    description: "For every element in an array, find the first greater element to its right. Return -1 if no greater element exists.",
    input: "nums = [4, 5, 2, 10, 8]",
    output: "[5, 10, 10, -1, -1]",
    explanation: "For example, the next greater element after 4 is 5, and after 5 is 10."

  },

  "Circular Queue Implementation": {
    description: "Implement a fixed-size circular queue that supports insertion, deletion, and retrieving the front and rear elements.",
    input: "capacity = 3; enqueue(10), enqueue(20), enqueue(30), dequeue(), enqueue(40)",
    output: "Front: 20, Rear: 40",
    explanation: "After removing 10, the freed position is reused to insert 40."

  },

  // STACKS AND QUEUES - HARD
  "Largest Rectangle in Histogram": {
    description: "Given an array of histogram bar heights, find the area of the largest rectangle that can be formed.",
    input: "heights = [2, 1, 5, 6, 2, 3]",
    output: "10",
    explanation: "The bars with heights 5 and 6 form a rectangle of height 5 and width 2, giving area 10."

  },

  "Sliding Window Maximum": {
    description: "Given an array and a window size k, find the maximum element in every contiguous window of size k.",
    input: "nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3",
    output: "[3, 3, 5, 5, 6, 7]",
    explanation: "The maximum value is calculated separately for each window of three consecutive elements."

  },

  // TREES - EASY
  "Find the Maximum Element in a Binary Tree": {
    description: "Given the root of a binary tree, find the largest value among all its nodes.",
    input: "root = [10, 5, 20, 3, 8]",
    output: "20",
    explanation: "The largest value among the tree nodes is 20."

  },

  "Find the Minimum Element in a Binary Tree": {
    description: "Given the root of a binary tree, find the smallest value among all its nodes.",
    input: "root = [10, 5, 20, 3, 8]",
    output: "3",
    explanation: "The smallest value among the tree nodes is 3."

  },

  "Count Nodes in a Binary Tree": {
    description: "Given the root of a binary tree, count the total number of nodes.",
    input: "root = [1, 2, 3, 4, 5]",
    output: "5",
    explanation: "The tree contains five nodes."

  },

  "Calculate the Height of a Binary Tree": {
    description: "Find the height of a binary tree, measured as the number of nodes on its longest root-to-leaf path.",
    input: "root = [1, 2, 3, 4, 5]",
    output: "3",
    explanation: "The longest path from root to leaf contains three nodes."

  },

  "Inorder Tree Traversal": {
    description: "Perform inorder traversal of a binary tree by visiting the left subtree, root node, and right subtree.",
    input: "root = [1, 2, 3, 4, 5]",
    output: "[4, 2, 5, 1, 3]",
    explanation: "Nodes are visited in Left, Root, Right order."

  },

  // TREES - MEDIUM
  "Preorder and Postorder Traversal": {
    description: "Given a binary tree, return its preorder and postorder traversal sequences.",
    input: "root = [1, 2, 3, 4, 5]",
    output: "Preorder: [1, 2, 4, 5, 3]; Postorder: [4, 5, 2, 3, 1]",
    explanation: "Preorder follows Root, Left, Right. Postorder follows Left, Right, Root."

  },

  "Level Order Traversal": {
    description: "Return the values of a binary tree level by level, from left to right.",
    input: "root = [3, 9, 20, null, null, 15, 7]",
    output: "[[3], [9, 20], [15, 7]]",
    explanation: "The root is visited first, followed by each level from left to right."

  },

  "Validate Binary Search Tree": {
    description: "Determine whether a binary tree satisfies the binary search tree property: left values are smaller and right values are larger than their parent.",
    input: "root = [2, 1, 3]",
    output: "true",
    explanation: "1 is smaller than 2 and 3 is greater than 2, so the tree is a valid BST."

  },

  // TREES - HARD
  "Lowest Common Ancestor in a Binary Tree": {
    description: "Given a binary tree and two nodes, find their lowest common ancestor, which is the deepest node that has both nodes as descendants.",
    input: "root = [3, 5, 1, 6, 2, 0, 8], p = 5, q = 1",
    output: "3",
    explanation: "Node 3 is the lowest node that has both 5 and 1 as descendants."

  },

  "Serialize and Deserialize Binary Tree": {
    description: "Design methods to convert a binary tree into a string and reconstruct the original tree from that string.",
    input: "root = [1, 2, 3, null, null, 4, 5]",
    output: "Serialized data can reconstruct [1, 2, 3, null, null, 4, 5]",
    explanation: "Serialization stores the tree structure and node values. Deserialization rebuilds the same tree."

  },

  // GRAPHS - EASY
  "Represent a Graph Using an Adjacency Matrix": {
    description: "Given the number of vertices and edges of an undirected graph, construct its adjacency matrix.",
    input: "vertices = 3, edges = [[0,1], [1,2]]",
    output: "[[0,1,0], [1,0,1], [0,1,0]]",
    explanation: "A value of 1 indicates an edge between two vertices, while 0 indicates no edge."

  },

  "Represent a Graph Using an Adjacency List": {
    description: "Represent a graph using an adjacency list where each vertex stores its connected neighbouring vertices.",
    input: "vertices = 4, edges = [[0,1], [0,2], [1,3]]",
    output: "0: [1,2]; 1: [0,3]; 2: [0]; 3: [1]",
    explanation: "Each vertex stores a list of vertices directly connected to it."

  },

  "Count the Number of Vertices": {
    description: "Given a graph, calculate the total number of vertices.",
    input: "vertices = [0, 1, 2, 3, 4]",
    output: "5",
    explanation: "The graph contains five distinct vertices."

  },

  "Count the Number of Edges": {
    description: "Given an undirected graph, count the total number of edges.",
    input: "vertices = 4, edges = [[0,1], [1,2], [2,3], [3,0]]",
    output: "4",
    explanation: "There are four connections between the vertices."

  },

  "Check Whether a Path Exists": {
    description: "Given a graph, a source vertex, and a destination vertex, determine whether a path exists between them.",
    input: "vertices = 4, edges = [[0,1], [1,2], [2,3]], source = 0, destination = 3",
    output: "true",
    explanation: "A path exists from 0 to 3 through vertices 1 and 2."

  },

  // GRAPHS - MEDIUM
  "Breadth First Search (BFS)": {
    description: "Traverse a graph starting from a given vertex using Breadth First Search. Visit neighbouring vertices level by level.",
    input: "vertices = 5, edges = [[0,1], [0,2], [1,3], [1,4]], start = 0",
    output: "[0, 1, 2, 3, 4]",
    explanation: "BFS uses a queue to visit all immediate neighbours before moving to the next level."

  },

  "Depth First Search (DFS)": {
    description: "Traverse a graph starting from a given vertex using Depth First Search. Explore as far as possible before backtracking.",
    input: "vertices = 5, edges = [[0,1], [0,2], [1,3], [1,4]], start = 0",
    output: "[0, 1, 3, 4, 2]",
    explanation: "DFS explores one branch deeply before returning to explore another branch."

  },

  "Detect Cycle in an Undirected Graph": {
    description: "Determine whether an undirected graph contains a cycle.",
    input: "vertices = 3, edges = [[0,1], [1,2], [2,0]]",
    output: "true",
    explanation: "The edges form a cycle connecting vertices 0, 1, and 2."

  },

  // GRAPHS - HARD
  "Dijkstra's Shortest Path Algorithm": {
    description: "Given a weighted graph with non-negative edge weights and a source vertex, find the shortest distance from the source to every other vertex.",
    input: "vertices = 4, edges = [[0,1,1], [0,2,4], [1,2,2], [1,3,6], [2,3,3]], source = 0",
    output: "[0, 1, 3, 6]",
    explanation: "The shortest distances from vertex 0 to vertices 0, 1, 2, and 3 are 0, 1, 3, and 6."

  },

  "Topological Sorting of a Directed Graph": {
    description: "Given a directed acyclic graph (DAG), return a linear ordering of its vertices such that every directed edge goes from an earlier vertex to a later vertex.",
    input: "vertices = 4, edges = [[0,1], [0,2], [1,3], [2,3]]",
    output: "[0, 1, 2, 3]",
    explanation: "Every vertex appears before the vertices it points to. Other valid topological orders may also exist."

  },

  // SORTING - EASY
  "Sort an Array in Ascending Order": {
    description: "Given an array of integers, arrange all elements in ascending order.",
    input: "nums = [5, 2, 8, 1, 3]",
    output: "[1, 2, 3, 5, 8]",
    explanation: "The elements are arranged from smallest to largest."

  },

  "Sort an Array in Descending Order": {
    description: "Given an array of integers, arrange all elements in descending order.",
    input: "nums = [5, 2, 8, 1, 3]",
    output: "[8, 5, 3, 2, 1]",
    explanation: "The elements are arranged from largest to smallest."

  },

  "Bubble Sort": {
    description: "Sort an array using Bubble Sort by repeatedly comparing adjacent elements and swapping them when they are in the wrong order.",
    input: "nums = [5, 1, 4, 2, 8]",
    output: "[1, 2, 4, 5, 8]",
    explanation: "Larger elements gradually move towards the end through repeated adjacent swaps."

  },

  "Selection Sort": {
    description: "Sort an array using Selection Sort by repeatedly selecting the smallest remaining element and placing it in the correct position.",
    input: "nums = [64, 25, 12, 22, 11]",
    output: "[11, 12, 22, 25, 64]",
    explanation: "The smallest element is selected in each pass and swapped into its correct position."

  },

  "Insertion Sort": {
    description: "Sort an array using Insertion Sort by inserting each element into its correct position in the already sorted portion.",
    input: "nums = [5, 2, 4, 6, 1, 3]",
    output: "[1, 2, 3, 4, 5, 6]",
    explanation: "Each element is compared with previous elements and inserted into the correct position."

  },

  // SORTING - MEDIUM
  "Merge Sort": {
    description: "Sort an array using the Merge Sort algorithm by dividing it into smaller parts, sorting them, and merging them.",
    input: "nums = [38, 27, 43, 3, 9, 82, 10]",
    output: "[3, 9, 10, 27, 38, 43, 82]",
    explanation: "The array is divided into halves until single elements remain, then the sorted parts are merged."

  },

  "Quick Sort": {
    description: "Sort an array using Quick Sort by selecting a pivot and partitioning elements into smaller and larger groups.",
    input: "nums = [10, 7, 8, 9, 1, 5]",
    output: "[1, 5, 7, 8, 9, 10]",
    explanation: "The pivot divides the array into partitions, which are sorted recursively."

  },

  "Sort Colors": {
    description: "Given an array containing only 0, 1, and 2, sort it in-place so that equal colors are grouped together in the order 0, 1, and 2.",
    input: "nums = [2, 0, 2, 1, 1, 0]",
    output: "[0, 0, 1, 1, 2, 2]",
    explanation: "All zeros appear first, followed by ones and then twos."

  },

  // SORTING - HARD
  "Count Inversions in an Array": {
    description: "Count pairs of indices (i, j) such that i < j and nums[i] > nums[j].",
    input: "nums = [2, 4, 1, 3, 5]",
    output: "3",
    explanation: "The inversion pairs are (2,1), (4,1), and (4,3)."

  },

  "Find the Kth Largest Element": {
    description: "Given an unsorted array and an integer k, find the kth largest element in the array.",
    input: "nums = [3, 2, 1, 5, 6, 4], k = 2",
    output: "5",
    explanation: "After sorting in descending order, the second largest element is 5."

  },

  // SEARCHING - EASY
  "Linear Search": {
    description: "Given an array and a target value, search for the target by checking each element one by one. Return its index or -1 if not found.",
    input: "nums = [10, 20, 30, 40], target = 30",
    output: "2",
    explanation: "The target 30 is found at index 2."

  },

  "Find an Element in an Array": {
    description: "Given an array of integers and a target value, determine whether the target exists in the array.",
    input: "nums = [4, 7, 1, 9, 3], target = 9",
    output: "true",
    explanation: "The value 9 is present in the array."

  },

  "Find the First Occurrence of an Element": {
    description: "Given an array and a target value, find the index of its first occurrence.",
    input: "nums = [2, 4, 4, 4, 6, 8], target = 4",
    output: "1",
    explanation: "The first occurrence of 4 is at index 1."

  },

  "Find the Last Occurrence of an Element": {
    description: "Given an array and a target value, find the index of its last occurrence.",
    input: "nums = [2, 4, 4, 4, 6, 8], target = 4",
    output: "3",
    explanation: "The last occurrence of 4 is at index 3."

  },

  "Count Occurrences of an Element": {
    description: "Given an array and a target value, count how many times the target appears.",
    input: "nums = [1, 2, 2, 2, 3, 4], target = 2",
    output: "3",
    explanation: "The value 2 appears three times."

  },

  // SEARCHING - MEDIUM
  "Binary Search": {
    description: "Given a sorted array and a target value, use binary search to find the target index. Return -1 if it does not exist.",
    input: "nums = [1, 3, 5, 7, 9], target = 7",
    output: "3",
    explanation: "Binary search repeatedly divides the search range in half until the target is found."

  },

  "Search in a Rotated Sorted Array": {
    description: "Given a sorted array that has been rotated at an unknown pivot, search for a target value in O(log n) time.",
    input: "nums = [4, 5, 6, 7, 0, 1, 2], target = 0",
    output: "4",
    explanation: "The target 0 is located at index 4."

  },

  "Find the First and Last Position of an Element": {
    description: "Given a sorted array and a target value, return the starting and ending indices of the target. Return [-1, -1] if it is absent.",
    input: "nums = [5, 7, 7, 8, 8, 10], target = 8",
    output: "[3, 4]",
    explanation: "The first 8 is at index 3 and the last 8 is at index 4."

  },

  // SEARCHING - HARD
  "Median of Two Sorted Arrays": {
    description: "Given two sorted arrays, find the median of the combined sorted data. The expected solution should run in O(log(m+n)) time.",
    input: "nums1 = [1, 3], nums2 = [2]",
    output: "2.0",
    explanation: "The combined sorted array is [1, 2, 3], whose middle value is 2."

  },

  "Kth Element of Two Sorted Arrays": {
    description: "Given two sorted arrays and an integer k, find the kth smallest element in their combined sorted order.",
    input: "nums1 = [2, 3, 6, 7, 9], nums2 = [1, 4, 8, 10], k = 5",
    output: "6",
    explanation: "The combined sorted array is [1, 2, 3, 4, 6, 7, 8, 9, 10]. The fifth element is 6."

  },

  // DYNAMIC PROGRAMMING - EASY
  "Fibonacci Number": {
    description: "Given an integer n, calculate the nth Fibonacci number. The sequence starts with F(0) = 0 and F(1) = 1.",
    input: "n = 6",
    output: "8",
    explanation: "The Fibonacci sequence is 0, 1, 1, 2, 3, 5, 8. Therefore, F(6) = 8."

  },

  "Climbing Stairs": {
    description: "You are climbing a staircase with n steps. You can climb either one or two steps at a time. Find the number of distinct ways to reach the top.",
    input: "n = 4",
    output: "5",
    explanation: "There are five ways to reach step 4 using steps of size 1 or 2."

  },

  "Minimum Cost Climbing Stairs": {
    description: "Given an array where cost[i] is the cost of stepping on stair i, find the minimum cost to reach the top. You may start at step 0 or step 1 and climb one or two steps.",
    input: "cost = [10, 15, 20]",
    output: "15",
    explanation: "Starting at step 1 costs 15, then you can reach the top."

  },

  "Maximum Sum of Non-Adjacent Elements": {
    description: "Given an array of integers, find the maximum sum of elements such that no two selected elements are adjacent.",
    input: "nums = [2, 7, 9, 3, 1]",
    output: "12",
    explanation: "Selecting 2, 9, and 1 gives the maximum sum of 12."

  },

  "Count Ways to Reach the Nth Stair": {
    description: "You are at stair 0 and can climb either one or two steps at a time. Find the number of distinct ways to reach stair n.",
    input: "n = 3",
    output: "3",
    explanation: "The possible sequences are 1+1+1, 1+2, and 2+1."

  },

  // DYNAMIC PROGRAMMING - MEDIUM
  "Coin Change": {
    description: "Given an array of coin denominations and an amount, find the minimum number of coins needed to make that amount. Return -1 if it is impossible.",
    input: "coins = [1, 2, 5], amount = 11",
    output: "3",
    explanation: "11 can be formed using 5 + 5 + 1, requiring three coins."

  },

  "Longest Common Subsequence": {
    description: "Given two strings, find the length of their longest subsequence that appears in both strings in the same relative order.",
    input: 'text1 = "abcde", text2 = "ace"',
    output: "3",
    explanation: 'The longest common subsequence is "ace", which has length 3.'

  },

  "0/1 Knapsack Problem": {
    description: "Given the weights and values of items and a knapsack capacity, find the maximum total value without exceeding the capacity. Each item can be selected at most once.",
    input: "weights = [1, 3, 4, 5], values = [1, 4, 5, 7], capacity = 7",
    output: "9",
    explanation: "Selecting items with weights 3 and 4 gives a total value of 9."

  },

  // DYNAMIC PROGRAMMING - HARD
  "Longest Increasing Subsequence": {
    description: "Given an integer array, find the length of the longest strictly increasing subsequence.",
    input: "nums = [10, 9, 2, 5, 3, 7, 101, 18]",
    output: "4",
    explanation: "One longest increasing subsequence is [2, 3, 7, 101], with length 4."

  },

  "Edit Distance": {
    description: "Given two strings, find the minimum number of operations required to convert the first string into the second. Allowed operations are insertion, deletion, and replacement.",
    input: 'word1 = "horse", word2 = "ros"',
    output: "3",
    explanation: 'Three operations are needed: horse -> rorse -> rose -> ros.'

  },

  // GREEDY ALGORITHMS - EASY
  "Activity Selection Problem": {
    description: "Given start and finish times of activities, select the maximum number of non-overlapping activities that can be performed by one person.",
    input: "start = [1, 3, 0, 5, 8, 5], finish = [2, 4, 6, 7, 9, 9]",
    output: "4",
    explanation: "The maximum compatible activities are (1,2), (3,4), (5,7), and (8,9)."

  },

  "Assign Cookies": {
    description: "Given children's greed factors and cookie sizes, assign at most one cookie to each child to satisfy as many children as possible.",
    input: "greed = [1, 2, 3], cookies = [1, 1]",
    output: "1",
    explanation: "Only one child can receive a cookie large enough to satisfy their greed factor."

  },

  "Maximum Number of Meetings": {
    description: "Given the starting and ending times of meetings, find the maximum number of meetings that can be scheduled in a single meeting room without overlap.",
    input: "start = [1, 3, 0, 5, 8, 5], end = [2, 4, 6, 7, 9, 9]",
    output: "4",
    explanation: "Choosing meetings that finish earliest allows the maximum number of non-overlapping meetings."

  },

  "Minimum Number of Coins": {
    description: "Given coin denominations and a target amount, find the minimum number of coins required to make the amount. Assume the greedy choice gives an optimal result for the given coin system.",
    input: "coins = [1, 2, 5, 10], amount = 18",
    output: "4",
    explanation: "18 can be formed using 10 + 5 + 2 + 1."

  },

  "Lemonade Change": {
    description: "You sell lemonade for $5. Each customer pays using a $5, $10, or $20 bill. Determine whether you can provide correct change to every customer, starting with no change.",
    input: "bills = [5, 5, 5, 10, 20]",
    output: "true",
    explanation: "You can give $5 change for the $10 bill and $15 change for the $20 bill."

  },

  // GREEDY ALGORITHMS - MEDIUM
  "Fractional Knapsack Problem": {
    description: "Given items with weights and values and a knapsack capacity, maximize total value. You may take fractions of items.",
    input: "weights = [10, 20, 30], values = [60, 100, 120], capacity = 50",
    output: "240",
    explanation: "Take the first two items completely and 20 units of the third item."

  },

  "Jump Game": {
    description: "Given an array where each element represents the maximum jump length from that position, determine whether you can reach the last index starting from the first index.",
    input: "nums = [2, 3, 1, 1, 4]",
    output: "true",
    explanation: "You can jump from index 0 to index 1, then reach the last index."

  },

  "Job Sequencing with Deadlines": {
    description: "Given jobs with deadlines and profits, schedule each job in one time slot before its deadline to maximize total profit.",
    input: "jobs = [[1, 2, 100], [2, 1, 19], [3, 2, 27], [4, 1, 25], [5, 3, 15]]",
    output: "Jobs completed: 2, Maximum profit: 127",
    explanation: "Scheduling jobs 1 and 3 gives a total profit of 127 within their deadlines."

  },

  // GREEDY ALGORITHMS - HARD
  "Minimum Number of Platforms": {
    description: "Given arrival and departure times of trains at a station, find the minimum number of platforms required so that no train has to wait.",
    input: "arrival = [900, 940, 950, 1100, 1500, 1800], departure = [910, 1200, 1120, 1130, 1900, 2000]",
    output: "3",
    explanation: "At the busiest time, three trains require platforms simultaneously."

  },

  "Candy Distribution": {
    description: "There are n children standing in a line, each with a rating. Give each child at least one candy. Children with a higher rating than their neighbours must receive more candies. Find the minimum total candies required.",
    input: "ratings = [1, 0, 2]",
    output: "5",
    explanation: "The minimum distribution is [2, 1, 2], requiring five candies."

  }



};

function outputsMatch(actual, expected) {
  const clean = (val) =>
    String(val || "")
      .trim()
      .replace(/^["']|["']$/g, "")
      .toLowerCase()
      .replace(/\s+/g, "");

  const a = clean(actual);
  const e = clean(expected);
  if (!a || !e) return false;
  if (a === e) return true;

  if (!Number.isNaN(Number(a)) && !Number.isNaN(Number(e)) && Number(a) === Number(e)) {
    return true;
  }

  const stripBrackets = (val) =>
    String(val || "")
      .trim()
      .replace(/^\[|\]$/g, "")
      .replace(/,/g, " ")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();

  return stripBrackets(actual) === stripBrackets(expected);
}

function Workspace({ problem, userId, isSolved = false, onBack, onSolved }) {
  const problemId = problem?.id;
  const initialLang = loadSavedLang(userId, problemId);
  const [language, setLanguage] = useState(initialLang);
  const [code, setCode] = useState(() => loadSavedCode(userId, problemId, initialLang));
  const [output, setOutput] = useState("Run your code to see output here.");
  const [runStatus, setRunStatus] = useState("idle");
  const [loading, setLoading] = useState(false);
  const [solvedNow, setSolvedNow] = useState(false);
  const dbCodeByLangRef = useRef({});
  const hasEditedRef = useRef(false);

  // Load saved accepted code from the backend if local storage doesn't have it yet
  useEffect(() => {
    if (!userId || !problemId) return;
    let active = true;

    fetch(`http://localhost:5001/submission/${userId}/${problemId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.byLanguage) return;
        dbCodeByLangRef.current = data.byLanguage;

        for (const [lang, savedCode] of Object.entries(data.byLanguage)) {
          if (savedCode && !loadSavedCode(userId, problemId, lang)) {
            try {
              localStorage.setItem(codeStorageKey(userId, problemId, lang), savedCode);
            } catch {
              // Ignore storage quota errors
            }
          }
        }

        if (!hasEditedRef.current) {
          const currentLocal = loadSavedCode(userId, problemId, initialLang);
          if (!currentLocal) {
            const preferredLang =
              data.byLanguage[initialLang]
                ? initialLang
                : data.latestLanguage && data.byLanguage[data.latestLanguage]
                  ? data.latestLanguage
                  : null;
            if (preferredLang) {
              setLanguage(preferredLang);
              setCode(data.byLanguage[preferredLang]);
            }
          }
        }
      })
      .catch((error) => {
        console.error("Error loading saved code:", error);
      });

    return () => {
      active = false;
    };
  }, [userId, problemId, initialLang]);

  const handleLanguageChange = (nextLang) => {
    saveLocalCode(userId, problemId, language, code);
    setLanguage(nextLang);
    const nextCode =
      loadSavedCode(userId, problemId, nextLang) ||
      dbCodeByLangRef.current[nextLang] ||
      "";
    setCode(nextCode);
    if (problemId) {
      try {
        localStorage.setItem(langStorageKey(userId, problemId), nextLang);
      } catch {
        // Ignore storage quota errors
      }
    }
  };

  const handleCodeChange = (value) => {
    const nextCode = value ?? "";
    hasEditedRef.current = true;
    setCode(nextCode);
    saveLocalCode(userId, problemId, language, nextCode);
  };

  const details = questionDetails[problem?.title];
  const difficulty = problem?.difficulty || "Easy";
  const diffClass = `difficulty difficulty-${difficulty.toLowerCase()}`;

  const handleRunCode = async () => {
    if (!code.trim()) {
      setOutput("Please write some code first.");
      setRunStatus("error");
      return;
    }

    setLoading(true);
    setRunStatus("running");
    setOutput("Running your code...");

    try {
      const response = await fetch("http://localhost:5001/run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          language,
          expected_output: details?.output || "",
          problem_id: problem?.id,
          user_id: userId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Execution request failed");
      }

      const resultText =
        result.stdout ||
        result.compile_output ||
        result.stderr ||
        result.message ||
        result.status?.description ||
        "Program executed with no output.";

      // Check whether the program produced the expected sample output
      if (
        result.status?.id === 3 &&
        outputsMatch(result.stdout, details?.output)
      ) {
        saveLocalCode(userId, problemId, language, code);
        dbCodeByLangRef.current = { ...dbCodeByLangRef.current, [language]: code };
        setSolvedNow(true);
        setRunStatus("solved");
        setOutput(`${resultText}\n\n✓ Solved & saved!`);
        onSolved?.(problem.id, { language, code });
      } else if (result.status?.id === 3 && details?.output) {
        setRunStatus("mismatch");
        setOutput(`${resultText}\n\nExpected output: ${details.output}`);
      } else if (result.status?.id && result.status.id !== 3) {
        setRunStatus("error");
        setOutput(resultText);
      } else {
        setRunStatus("idle");
        setOutput(resultText);
      }
    } catch (error) {
      setRunStatus("error");
      setOutput("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const statusLabel = {
    idle: "Output",
    running: "Running...",
    solved: "Accepted",
    mismatch: "Output Mismatch",
    error: "Error",
  }[runStatus];

  return (
    <div className="workspace">
      {/* Top Navigation */}
      <header className="workspace-header">
        <div className="workspace-brand">⚡ Code pro</div>
        <span className="workspace-subtitle">DSA Coding Workspace</span>
        <button type="button" className="back-button" onClick={onBack}>
          ← Back to Problems
        </button>
      </header>

      {/* Main Split Workspace */}
      <div className="workspace-main">
        {/* Left: Problem Statement */}
        <section className="question-panel">
          <div className="question-header">
            <h2>{problem?.title || "Select a Problem"}</h2>
            <div className="question-meta">
              <span className={diffClass}>{difficulty}</span>
              {problem?.topic && (
                <span className="topic-badge">{problem.topic}</span>
              )}
              {(isSolved || solvedNow) && (
                <span className="solved-badge">✓ Solved</span>
              )}
            </div>
          </div>

          {details ? (
            <div className="question-body">
              <div className="question-section">
                <h3>Description</h3>
                <p>{details.description}</p>
              </div>

              <div className="question-section">
                <h3>Example</h3>
                <div className="example-card">
                  <div className="example-row">
                    <span className="example-label">Input</span>
                    <code>{details.input}</code>
                  </div>
                  <div className="example-row">
                    <span className="example-label">Output</span>
                    <code>{details.output}</code>
                  </div>
                </div>
              </div>

              <div className="question-section">
                <h3>Explanation</h3>
                <p>{details.explanation}</p>
              </div>
            </div>
          ) : (
            <div className="question-body">
              <p className="muted-text">
                Details for this question will be added soon.
              </p>
            </div>
          )}
        </section>

        {/* Right: Code Editor + Output Console */}
        <div className="editor-column">
          <section className="editor-panel">
            <div className="editor-toolbar">
              <div className="editor-title">
                <span className="editor-dot" />
                <h3>Code Editor</h3>
              </div>

              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                aria-label="Select programming language"
              >
                <option value="python">Python</option>
                <option value="c">C</option>
                <option value="cpp">C++</option>
              </select>
            </div>

            <div className="code-editor">
              <Editor
                height="340px"
                language={language}
                theme="vs-dark"
                value={code}
                onChange={handleCodeChange}
                options={{
                  fontSize: 13,
                  minimap: { enabled: false },
                  automaticLayout: true,
                  wordWrap: "on",
                  scrollBeyondLastLine: false,
                  lineNumbers: "on",
                  padding: { top: 10, bottom: 10 },
                }}
              />
            </div>

            <div className="editor-footer">
              <span className="editor-hint">
                Match the sample output to mark solved
              </span>
              <button
                type="button"
                className="run-button"
                onClick={handleRunCode}
                disabled={loading}
              >
                {loading ? "Running..." : "▶ Run Code"}
              </button>
            </div>
          </section>

          <section className={`output-panel status-${runStatus}`}>
            <div className="output-header">
              <h3>Console</h3>
              <span className={`output-status status-${runStatus}`}>
                {statusLabel}
              </span>
            </div>
            <pre className="output-content">{output}</pre>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Workspace;
