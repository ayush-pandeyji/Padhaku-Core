# Recommendation Agent Documentation

This document covers the architectural design, algorithmic workflows, operations, and failure strategies of the **Recommendation Agent** in Padhaku-Core.

---

## 1. Architectural Overview

The Recommendation Agent is a service coordinating input from the PostgreSQL database (concept graphs) and the mastery scores to produce learning queues.

```mermaid
flowchart TD
    Request[API Recommendation Request] --> LoadMastery[Load Student Mastery Scores]
    LoadMastery --> GraphResolve[Resolve Syllabus Dependency Graph]
    GraphResolve --> IdentifyWeak[Identify Weak Concepts & Prerequisite Gaps]
    IdentifyWeak --> ApplySM2[Process Spaced Repetition Queue SM-2]
    ApplySM2 --> MergeQueue[Merge & Prioritize Items]
    MergeQueue --> Response[Return Recommendation Payload]
```

---

## 2. Recommendation Logic Deep Dive

### 2.1 Prerequisite Graph Resolution
The concept taxonomy is modeled as a Directed Acyclic Graph (DAG) in PostgreSQL:
- **Node**: A specific concept (e.g., "Quadratic Equations").
- **Edge**: Prerequisite link (A $\to$ B, where A is a prerequisite for B).

The recommendation engine executes a reverse topological traversal starting at weak nodes. For any concept node $C$ with mastery score $M_C < 0.60$:
1. Fetch all parent nodes $P \in \text{Prerequisites}(C)$.
2. If any parent node $P$ has mastery $M_P < 0.70$:
   - Recurse on $P$. Add $P$ to the high-priority **Revision Path**.
   - Temporarily disable node $C$ from the recommendations list.
3. If all prerequisites are satisfied ($M_P \ge 0.70$), add $C$ to the recommendations queue.

### 2.2 Memory Decay Spaced Repetition
For concepts already mastered, the agent calculates a memory strength retention coefficient. If a concept has a calculated review schedule matching today's date, it is injected into the recommendation queue with a `spaced_repetition` tag.

---

## 3. Operational Procedures

### 3.1 DB Indexes Optimization
Syllabus graph resolutions require fast recursive queries. The agent uses recursive Common Table Expressions (CTEs) in PostgreSQL. The database must contain the following indices:
```sql
CREATE INDEX idx_concepts_subject_grade ON concepts(subject, grade_level);
CREATE INDEX idx_prerequisites_parent_child ON prerequisites(parent_id, child_id);
```

### 3.2 CLI and Diagnostic Utilities
- **Dump Recommendation Queue for Debugging**:
  ```bash
  python -m recommendation_agent.cli debug --student_id student-12345
  ```
- **Force recalculate recommended queues**:
  ```bash
  python -m recommendation_agent.cli compute --all-students
  ```

---

## 4. Error Handling & Retry Strategy

### 4.1 Missing Mastery Scores
- **Scenario**: A new student with zero quiz attempts requests recommendations.
- **Handling**: The system detects the empty mastery list and defaults to a baseline **Onboarding Path** (defined by the syllabus root nodes for their registered grade level).

### 4.2 DB Connection Failure
- **Strategy**:
  - Connection retries happen up to 3 times with a 2-second delay.
  - If PostgreSQL is offline, recommendations fall back to a locally cached list of top popular questions for that grade level stored in Redis.

---

## 5. Implementation Walkthrough
A conceptual breakdown of the recommendation resolver:
```python
def resolve_recommendations(student_id, subject, target_grade):
    # 1. Fetch mastery and prerequisite structures
    mastery = db.get_student_mastery(student_id, subject)
    graph = db.get_dependency_graph(subject, target_grade)
    
    recs = []
    
    # 2. Iterate through all nodes to find weaknesses
    for concept in graph.nodes:
        m_score = mastery.get(concept.name, 0.0)
        
        if m_score < 0.60:
            # Check prerequisites
            unsatisfied = []
            for prereq in graph.get_prerequisites(concept):
                p_score = mastery.get(prereq.name, 0.0)
                if p_score < 0.70:
                    unsatisfied.append(prereq)
            
            if unsatisfied:
                # Add prerequisites to revision paths
                for p in unsatisfied:
                    recs.append(Recommendation(
                        type="concept_revision",
                        concept_name=p.name,
                        priority=1,
                        reason=f"Prerequisite for {concept.name} is weak."
                    ))
            else:
                recs.append(Recommendation(
                    type="concept_revision",
                    concept_name=concept.name,
                    priority=2,
                    reason="Concept mastery is weak."
                ))
                
    # 3. Add Spaced Repetition items due
    due_concepts = db.get_due_spaced_repetition(student_id, subject)
    for dc in due_concepts:
        recs.append(Recommendation(
            type="spaced_repetition",
            concept_name=dc.name,
            priority=3,
            reason="Review due."
        ))
        
    return sort_and_deduplicate(recs)
```
