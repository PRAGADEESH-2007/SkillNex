import os
import re

# Fallback intelligent code analyst and career mentor response generator
def generate_ai_response(message: str, active_file_name: str = None, active_file_content: str = None, chat_history: list = []) -> dict:
    msg_lower = message.lower()
    
    # 1. Replicate the specific conversation from the workspace screenshot
    # If this is the initial loaded state or first question about the loop
    if "infinite loop" in msg_lower or ("loop" in msg_lower and "line 18" in msg_lower) or ("reset" in msg_lower and "current_sum" in msg_lower):
        return {
            "message": "Moving the check outside the loop resets `current_sum` when it dips below zero, which correctly implements the Kadane's algorithm reset condition and avoids keeping it locked in negative values. Here is the corrected implementation:\n\n```python\ndef find_max_subarray_sum(nums):\n    current_sum = 0\n    max_sum = nums[0] if nums else 0\n    \n    for num in nums:\n        current_sum = current_sum + num\n        if current_sum > max_sum:\n            max_sum = current_sum\n        if current_sum < 0:\n            current_sum = 0 # Moved check out of the loop and reset correctly\n            \n    return max_sum\n```\nWould you like me to explain the time complexity or run tests on this corrected function?",
            "suggested_fix": """def find_max_subarray_sum(nums):
    current_sum = 0
    max_sum = nums[0] if nums else 0
    
    for num in nums:
        current_sum = current_sum + num
        if current_sum > max_sum:
            max_sum = current_sum
        if current_sum < 0:
            current_sum = 0
            
    return max_sum"""
        }
        
    elif "thanks" in msg_lower or "i see it" in msg_lower or "thank you" in msg_lower:
        return {
            "message": "You're welcome! I'm glad I could help you spot that bug. Remember, in Kadane's algorithm, we discard negative prefix sums, so resetting `current_sum` to `0` when it becomes negative is crucial. Let me know if you want to explore tree traversals or graph algorithms next!",
            "suggested_fix": None
        }

    # 2. General code optimizer request
    elif "optimize" in msg_lower or "performance" in msg_lower or "faster" in msg_lower:
        if active_file_content and "def find_max_subarray" in active_file_content:
            return {
                "message": "Looking at your code, the current implementation operates in O(N) time complexity and O(1) space complexity, which is already optimal for Kadane's algorithm. To optimize the code quality further, you can clean up the unused loops, fix the incorrect syntax (`if current_sum < 0::`), and add proper type hinting for readability.",
                "suggested_fix": """def find_max_subarray_sum(nums: list[int]) -> int:
    \"\"\"
    Calculates the maximum subarray sum using Kadane's Algorithm.
    Time Complexity: O(N) | Space Complexity: O(1)
    \"\"\"
    if not nums:
        return 0
        
    max_so_far = nums[0]
    curr_max = nums[0]
    
    for num in nums[1:]:
        curr_max = max(num, curr_max + num)
        max_so_far = max(max_so_far, curr_max)
        
    return max_so_far"""
            }
        else:
            return {
                "message": "To optimize your current code, please make sure you:\n1. Eliminate nested loops where a hash map or two-pointer technique can achieve O(N) complexity.\n2. Avoid redundant calculations by caching values (Memoization/Dynamic Programming).\n3. Use built-in structures and libraries, which are highly optimized in C/C++/Python/Java.",
                "suggested_fix": None
            }

    # 3. Requesting Code Explanations or Help
    elif "explain" in msg_lower or "how does" in msg_lower or "what is" in msg_lower:
        if "kadane" in msg_lower or "subarray" in msg_lower:
            return {
                "message": "### Kadane's Algorithm Explained\n\nKadane's algorithm is a dynamic programming approach to find the maximum sum of a contiguous subarray in a 1D array of numbers. \n\n**Core Logic:**\n1. At each position `i` in the array, the maximum subarray ending at `i` is either just the element `nums[i]` itself, or the element `nums[i]` combined with the maximum subarray ending at `i-1`.\n2. We keep track of the global maximum sum found so far.\n\n**Complexity:**\n- **Time Complexity:** O(N) because we iterate through the array exactly once.\n- **Space Complexity:** O(1) as we only use a few variable counters.",
                "suggested_fix": None
            }
        elif "linked list" in msg_lower or "singly" in msg_lower:
            return {
                "message": "A **Linked List** is a linear data structure where elements are not stored in contiguous memory locations. Instead, each element (node) contains two parts:\n1. **Data:** The actual value.\n2. **Next Pointer:** A reference to the next node in the sequence.\n\n**Advantages:**\n- Dynamic sizing (can grow/shrink easily).\n- Efficient insertions and deletions compared to arrays (O(1) if pointer is known).\n\n**Disadvantages:**\n- O(N) sequential access time (cannot access element at index `k` in O(1) time).",
                "suggested_fix": None
            }
        else:
            return {
                "message": f"Sure! I see you are working on `{active_file_name or 'a project file'}`. What specific part of the code, algorithm, or data structure would you like me to break down for you?",
                "suggested_fix": None
            }
            
    # 4. Fallback response
    else:
        return {
            "message": f"Hello! I am your SkillNex AI Mentor. I am analyzing your workspace project `InterviewPrep_DSA` and your currently open file `{active_file_name or 'none'}`.\n\nI can help you:\n1. Debug logical errors or compilation syntax problems.\n2. Explain complex DSA & System Design topics.\n3. Convert code between Python, C++, Java, JS, or Go.\n4. Optimize algorithms for time and space efficiency.\n\nWhat would you like to build or debug today?",
            "suggested_fix": None
        }

# AI Mock Interview Question Generator
def generate_interview_question(role: str, chat_history: list) -> str:
    """
    Generates realistic, sequential technical interview questions based on the candidate's target role.
    """
    # Count the number of user turns in the chat history to determine interview phase
    user_turns = [c for c in chat_history if c.get("sender") == "user"]
    turn_count = len(user_turns)
    
    if turn_count == 0:
        return f"Welcome to your SkillNex AI Technical Mock Interview for the **{role}** position. Let's start with a brief introduction. Could you tell me about yourself and your experience with programming languages like Python or Java?"
        
    elif turn_count == 1:
        return "Excellent. Let's dive into some technical questions. In a high-traffic production application, what are the key differences between SQL (e.g., PostgreSQL) and NoSQL (e.g., MongoDB) databases, and how do you decide which one to use?"
        
    elif turn_count == 2:
        return "Good explanation. Let's discuss data structures. Suppose you need to implement a system that tracks the top 100 most frequent search terms in real-time. Which data structures would you select to ensure optimal search and insert operations?"
        
    elif turn_count == 3:
        return "That's a solid choice. Let's wrap up with a coding logic scenario. In Python, if you have a generator function yielding data streams, how do you handle exception handling inside a generator, and what is the difference between `yield` and `return` in terms of memory efficiency?"
        
    else:
        # Generate summary assessment
        return "Thank you! That completes our technical session. Based on your answers, here is my feedback:\n\n- **Technical Knowledge:** Strong understanding of databases and data structures (88/100).\n- **Communication:** Clear and structured explanations (85/100).\n- **Core Language Concepts:** Good grasp of Python internals.\n\n**Areas to improve:** Read more about Heap and Trie optimizations for frequency counters.\n\nI have logged this mock interview in your dashboard under average assessment scores!"
