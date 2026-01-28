"""
Clinical Trials Intelligence Multi-Agent System
Master agent coordinates two worker agents:
1. ClinicalTrials API Worker - extracts data from ClinicalTrials.gov
2. Perplexity Research Worker - performs web research and analysis
"""

import os
import json
import asyncio
from typing import TypedDict, Annotated, List, Dict, Any, Optional
from dataclasses import dataclass, field
from datetime import datetime
import requests
from perplexity import Perplexity
import matplotlib
matplotlib.use('Agg')  # Use non-GUI backend for headless environments
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns
from langgraph.graph import StateGraph, END
import operator

# Global Memory

@dataclass
class GlobalMemory:
    """Shared memory across all agents"""
    user_query: str = ""
    query_intent: Dict[str, Any] = field(default_factory=dict)
    clinical_trials_data: Dict[str, Any] = field(default_factory=dict)
    research_insights: Dict[str, Any] = field(default_factory=dict)
    combined_analysis: Dict[str, Any] = field(default_factory=dict)
    execution_log: List[str] = field(default_factory=list)
    errors: List[str] = field(default_factory=list)
    timestamp: str = field(default_factory=lambda: datetime.now().isoformat())
    
    def log(self, message: str):
        """Add log entry"""
        self.execution_log.append(f"[{datetime.now().strftime('%H:%M:%S')}] {message}")
    
    def add_error(self, error: str):
        """Add error entry"""
        self.errors.append(f"[{datetime.now().strftime('%H:%M:%S')}] {error}")


# State definition between Agents(Master<->Worker)

class AgentState(TypedDict):
    """State passed between agents in the workflow"""
    messages: Annotated[List[str], operator.add]
    user_query: str
    query_analysis: Dict[str, Any]
    clinical_data: Dict[str, Any]
    research_data: Dict[str, Any]
    final_report: Dict[str, Any]
    next_step: str
    memory: GlobalMemory


# Clinical trails api worker agent

class ClinicalTrialsWorker:
    """Worker agent for ClinicalTrials.gov API interactions"""
    
    BASE_URL = "https://clinicaltrials.gov/api/v2"
    
    def __init__(self, memory: GlobalMemory):
        self.memory = memory
        self.name = "ClinicalTrials API Worker"
    
    def search_studies(self, query_params: Dict[str, Any]) -> Dict[str, Any]:
        """Search clinical trials studies"""
        try:
            self.memory.log(f"{self.name}: Searching studies with params: {query_params}")
            
            url = f"{self.BASE_URL}/studies"
            params = {
                "query.term": query_params.get("condition", ""),
                "pageSize": query_params.get("page_size", 50),
                "format": "json"
            }
            
            response = requests.get(url, params=params, timeout=30)
            response.raise_for_status()
            data = response.json()
            
            self.memory.log(f"{self.name}: Retrieved {len(data.get('studies', []))} studies")
            return data
            
        except Exception as e:
            error_msg = f"{self.name}: Error searching studies - {str(e)}"
            self.memory.add_error(error_msg)
            return {"error": str(e)}
    
    def get_study_details(self, nct_id: str) -> Dict[str, Any]:
        """Get detailed information for a specific study"""
        try:
            self.memory.log(f"{self.name}: Fetching details for study {nct_id}")
            
            url = f"{self.BASE_URL}/studies/{nct_id}"
            response = requests.get(url, timeout=30)
            response.raise_for_status()
            
            return response.json()
            
        except Exception as e:
            error_msg = f"{self.name}: Error fetching study {nct_id} - {str(e)}"
            self.memory.add_error(error_msg)
            return {"error": str(e)}
    
    def get_field_values(self, field_name: str) -> Dict[str, Any]:
        """Get statistics for specific field values"""
        try:
            self.memory.log(f"{self.name}: Getting field values for {field_name}")
            
            url = f"{self.BASE_URL}/stats/field/values"
            params = {"field": field_name}
            response = requests.get(url, params=params, timeout=30)
            response.raise_for_status()
            
            return response.json()
            
        except Exception as e:
            error_msg = f"{self.name}: Error fetching field values - {str(e)}"
            self.memory.add_error(error_msg)
            return {"error": str(e)}
    
    def analyze_trials(self, query_params: Dict[str, Any]) -> Dict[str, Any]:
        """Main analysis function for clinical trials"""
        self.memory.log(f"{self.name}: Starting comprehensive trial analysis")
        
        # Search studies
        studies_data = self.search_studies(query_params)
        
        if "error" in studies_data:
            return studies_data
        
        studies = studies_data.get("studies", [])
        
        # Extract and analyze data
        analysis = {
            "total_studies": len(studies),
            "phase_distribution": self._analyze_phases(studies),
            "sponsor_profiles": self._analyze_sponsors(studies),
            "status_distribution": self._analyze_status(studies),
            "enrollment_stats": self._analyze_enrollment(studies),
            "study_types": self._analyze_study_types(studies),
            "raw_studies": studies[:10]  # Keep first 10 for detailed view
        }
        
        self.memory.clinical_trials_data = analysis
        self.memory.log(f"{self.name}: Analysis complete")
        
        return analysis
    
    def _analyze_phases(self, studies: List[Dict]) -> Dict[str, int]:
        """Analyze phase distribution"""
        phases = {}
        for study in studies:
            phase = study.get("protocolSection", {}).get("designModule", {}).get("phases", ["UNKNOWN"])
            phase_str = ", ".join(phase) if isinstance(phase, list) else str(phase)
            phases[phase_str] = phases.get(phase_str, 0) + 1
        return phases
    
    def _analyze_sponsors(self, studies: List[Dict]) -> Dict[str, int]:
        """Analyze sponsor distribution"""
        sponsors = {}
        for study in studies:
            sponsor = study.get("protocolSection", {}).get("sponsorCollaboratorsModule", {}).get("leadSponsor", {}).get("name", "UNKNOWN")
            sponsors[sponsor] = sponsors.get(sponsor, 0) + 1
        return dict(sorted(sponsors.items(), key=lambda x: x[1], reverse=True)[:10])
    
    def _analyze_status(self, studies: List[Dict]) -> Dict[str, int]:
        """Analyze trial status distribution"""
        statuses = {}
        for study in studies:
            status = study.get("protocolSection", {}).get("statusModule", {}).get("overallStatus", "UNKNOWN")
            statuses[status] = statuses.get(status, 0) + 1
        return statuses
    
    def _analyze_enrollment(self, studies: List[Dict]) -> Dict[str, Any]:
        """Analyze enrollment statistics"""
        enrollments = []
        for study in studies:
            enrollment = study.get("protocolSection", {}).get("designModule", {}).get("enrollmentInfo", {}).get("count")
            if enrollment:
                enrollments.append(enrollment)
        
        if enrollments:
            return {
                "mean": sum(enrollments) / len(enrollments),
                "min": min(enrollments),
                "max": max(enrollments),
                "total": sum(enrollments)
            }
        return {}
    
    def _analyze_study_types(self, studies: List[Dict]) -> Dict[str, int]:
        """Analyze study type distribution"""
        types = {}
        for study in studies:
            study_type = study.get("protocolSection", {}).get("designModule", {}).get("studyType", "UNKNOWN")
            types[study_type] = types.get(study_type, 0) + 1
        return types


# Perplexity research worker agent

class PerplexityResearchWorker:
    """Worker agent for Perplexity AI research"""
    
    def __init__(self, memory: GlobalMemory):
        self.memory = memory
        self.name = "Perplexity Research Worker"
        # Set API key from environment or use provided key
        api_key = os.environ.get('PERPLEXITY_API_KEY', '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')
        self.client = Perplexity(api_key=api_key)
    
    def research_condition(self, condition: str) -> Dict[str, Any]:
        """Research medical condition and treatment landscape"""
        try:
            self.memory.log(f"{self.name}: Researching condition: {condition}")
            
            # Perform structured research
            completion = self.client.chat.completions.create(
                messages=[
                    {
                        "role": "user",
                        "content": f"""Provide a comprehensive analysis of {condition} including:
                        1. Current treatment landscape and emerging therapies
                        2. Key pharmaceutical companies and research institutions involved
                        3. Recent breakthrough clinical trials
                        4. Unmet medical needs and research gaps
                        5. Patient population characteristics and prevalence
                        
                        Format as structured data."""
                    }
                ],
                model="sonar-pro",
                web_search_options={
                    "search_domain_filter": ["clinicaltrials.gov", "nih.gov", "pubmed.ncbi.nlm.nih.gov"],
                    "search_recency_filter": "year"
                }
            )
            
            research_summary = completion.choices[0].message.content
            
            # Get citations
            citations = []
            if hasattr(completion, 'citations'):
                citations = completion.citations
            
            result = {
                "condition": condition,
                "analysis": research_summary,
                "citations": citations,
                "timestamp": datetime.now().isoformat()
            }
            
            self.memory.log(f"{self.name}: Research complete")
            return result
            
        except Exception as e:
            error_msg = f"{self.name}: Error during research - {str(e)}"
            self.memory.add_error(error_msg)
            return {"error": str(e)}
    
    def find_comparable_studies(self, study_info: Dict[str, Any]) -> Dict[str, Any]:
        """Find comparable clinical trials using web search"""
        try:
            self.memory.log(f"{self.name}: Finding comparable studies")
            
            search_query = f"similar clinical trials {study_info.get('condition', '')} {study_info.get('phase', '')}"
            
            search = self.client.search.create(
                query=[search_query]
            )
            
            results = []
            for result in search.results:
                results.append({
                    "title": result.title,
                    "url": result.url,
                    "snippet": getattr(result, 'snippet', '')
                })
            
            return {
                "query": search_query,
                "results": results,
                "count": len(results)
            }
            
        except Exception as e:
            error_msg = f"{self.name}: Error finding comparable studies - {str(e)}"
            self.memory.add_error(error_msg)
            return {"error": str(e)}
    
    def analyze_trial_outcomes(self, condition: str) -> Dict[str, Any]:
        """Analyze trial outcome trends and failure modes"""
        try:
            self.memory.log(f"{self.name}: Analyzing trial outcomes for {condition}")
            
            completion = self.client.chat.completions.create(
                messages=[
                    {
                        "role": "user",
                        "content": f"""Analyze clinical trial outcomes and failure patterns for {condition}:
                        1. Common reasons for trial discontinuation
                        2. Success rates by phase
                        3. Endpoint analysis trends
                        4. Safety and efficacy patterns
                        
                        Provide data-driven insights."""
                    }
                ],
                model="sonar-pro",
                web_search_options={
                    "search_recency_filter": "year"
                }
            )
            
            return {
                "condition": condition,
                "outcome_analysis": completion.choices[0].message.content,
                "timestamp": datetime.now().isoformat()
            }
            
        except Exception as e:
            error_msg = f"{self.name}: Error analyzing outcomes - {str(e)}"
            self.memory.add_error(error_msg)
            return {"error": str(e)}
    
    def comprehensive_research(self, query_context: Dict[str, Any]) -> Dict[str, Any]:
        """Perform comprehensive research across multiple dimensions"""
        self.memory.log(f"{self.name}: Starting comprehensive research")
        
        condition = query_context.get("condition", "")
        
        research_data = {
            "condition_research": self.research_condition(condition),
            "outcome_analysis": self.analyze_trial_outcomes(condition),
            "comparable_studies": self.find_comparable_studies(query_context),
            "research_timestamp": datetime.now().isoformat()
        }
        
        self.memory.research_insights = research_data
        self.memory.log(f"{self.name}: Comprehensive research complete")
        
        return research_data


# Master agent

class MasterAgent:
    """Master agent that coordinates worker agents and synthesizes results"""
    
    def __init__(self, memory: GlobalMemory):
        self.memory = memory
        self.name = "Master Agent"
        self.clinical_worker = ClinicalTrialsWorker(memory)
        self.research_worker = PerplexityResearchWorker(memory)
    
    def analyze_query(self, state: AgentState) -> AgentState:
        """Analyze user query and determine execution plan"""
        self.memory.log(f"{self.name}: Analyzing user query")
        
        query = state["user_query"]
        
        # Extract key parameters from query
        condition = self._extract_condition(query)
        analysis = {
            "raw_query": query,
            "condition": condition,
            "intent": self._classify_intent(query),
            "requires_api": True,
            "requires_research": True,
            "parameters": {
                "condition": condition,  # Pass condition to API worker
                "page_size": 50
            }
        }
        
        state["query_analysis"] = analysis
        state["messages"].append(f"{self.name}: Query analyzed - Focus: {analysis['condition']}")
        state["next_step"] = "execute_workers"
        
        self.memory.query_intent = analysis
        return state
    
    def _extract_condition(self, query: str) -> str:
        """Extract medical condition from query"""
        # Simple extraction - in production, use NLP
        query_lower = query.lower()
        conditions = ["cancer", "diabetes", "alzheimer", "covid", "heart disease", 
                     "parkinson", "asthma", "copd", "stroke", "depression"]
        
        for condition in conditions:
            if condition in query_lower:
                return condition
        
        # Default: use full query
        return query
    
    def _classify_intent(self, query: str) -> str:
        """Classify query intent"""
        query_lower = query.lower()
        
        if "sponsor" in query_lower or "company" in query_lower:
            return "sponsor_analysis"
        elif "phase" in query_lower:
            return "phase_analysis"
        elif "outcome" in query_lower or "result" in query_lower:
            return "outcome_analysis"
        else:
            return "general_intelligence"
    
    def coordinate_workers(self, state: AgentState) -> AgentState:
        """Coordinate parallel execution of worker agents"""
        self.memory.log(f"{self.name}: Coordinating worker agents")
        
        query_analysis = state["query_analysis"]
        
        # Execute workers in parallel (simulated)
        clinical_data = self.clinical_worker.analyze_trials(query_analysis["parameters"])
        research_data = self.research_worker.comprehensive_research(query_analysis)
        
        state["clinical_data"] = clinical_data
        state["research_data"] = research_data
        state["messages"].append(f"{self.name}: Worker agents completed tasks")
        state["next_step"] = "synthesize"
        
        return state
    
    def synthesize_results(self, state: AgentState) -> AgentState:
        """Synthesize results from both workers"""
        self.memory.log(f"{self.name}: Synthesizing results")
        
        clinical_data = state["clinical_data"]
        research_data = state["research_data"]
        
        # Create comprehensive report
        report = {
            "executive_summary": self._create_summary(clinical_data, research_data),
            "clinical_trials_analysis": clinical_data,
            "research_insights": research_data,
            "recommendations": self._generate_recommendations(clinical_data, research_data),
            "visualizations_generated": [],
            "timestamp": datetime.now().isoformat()
        }
        
        state["final_report"] = report
        state["messages"].append(f"{self.name}: Results synthesized")
        state["next_step"] = "visualize"
        
        self.memory.combined_analysis = report
        return state
    
    def _create_summary(self, clinical_data: Dict, research_data: Dict) -> str:
        """Create executive summary"""
        summary_parts = []
        
        if "total_studies" in clinical_data:
            summary_parts.append(f"Found {clinical_data['total_studies']} clinical trials")
        
        if "phase_distribution" in clinical_data:
            phases = clinical_data["phase_distribution"]
            summary_parts.append(f"Phase distribution: {len(phases)} distinct phases")
        
        if "condition_research" in research_data:
            summary_parts.append("Comprehensive research analysis completed")
        
        return " | ".join(summary_parts)
    
    def _generate_recommendations(self, clinical_data: Dict, research_data: Dict) -> List[str]:
        """Generate actionable recommendations"""
        recommendations = []
        
        # Based on clinical data
        if clinical_data.get("total_studies", 0) > 100:
            recommendations.append("High competition in this therapeutic area - consider niche positioning")
        
        if "phase_distribution" in clinical_data:
            phases = clinical_data["phase_distribution"]
            if "PHASE3" in phases or "Phase 3" in str(phases):
                recommendations.append("Multiple Phase 3 trials active - market entry timing is critical")
        
        # Based on research insights
        if "outcome_analysis" in research_data:
            recommendations.append("Review historical failure modes to optimize trial design")
        
        recommendations.append("Continue monitoring competitive landscape for emerging trends")
        
        return recommendations
    
    def generate_visualizations(self, state: AgentState) -> AgentState:
        """Generate charts and graphs"""
        self.memory.log(f"{self.name}: Generating visualizations")
        
        clinical_data = state["clinical_data"]
        viz_files = []
        
        try:
            # Set style
            sns.set_style("whitegrid")
            
            # 1. Phase Distribution
            if "phase_distribution" in clinical_data and clinical_data["phase_distribution"]:
                fig, ax = plt.subplots(figsize=(10, 6))
                phases = clinical_data["phase_distribution"]
                ax.bar(phases.keys(), phases.values(), color='steelblue')
                ax.set_xlabel('Trial Phase')
                ax.set_ylabel('Number of Trials')
                ax.set_title('Clinical Trial Phase Distribution')
                plt.xticks(rotation=45, ha='right')
                plt.tight_layout()
                filename = 'phase_distribution.png'
                plt.savefig(filename, dpi=300, bbox_inches='tight')
                plt.close()
                viz_files.append(filename)
                self.memory.log(f"{self.name}: Generated {filename}")
            
            # 2. Status Distribution
            if "status_distribution" in clinical_data and clinical_data["status_distribution"]:
                fig, ax = plt.subplots(figsize=(10, 6))
                statuses = clinical_data["status_distribution"]
                ax.pie(statuses.values(), labels=statuses.keys(), autopct='%1.1f%%', startangle=90)
                ax.set_title('Trial Status Distribution')
                plt.tight_layout()
                filename = 'status_distribution.png'
                plt.savefig(filename, dpi=300, bbox_inches='tight')
                plt.close()
                viz_files.append(filename)
                self.memory.log(f"{self.name}: Generated {filename}")
            
            # 3. Top Sponsors
            if "sponsor_profiles" in clinical_data and clinical_data["sponsor_profiles"]:
                fig, ax = plt.subplots(figsize=(12, 6))
                sponsors = clinical_data["sponsor_profiles"]
                ax.barh(list(sponsors.keys()), list(sponsors.values()), color='coral')
                ax.set_xlabel('Number of Trials')
                ax.set_ylabel('Sponsor')
                ax.set_title('Top 10 Sponsors by Trial Count')
                plt.tight_layout()
                filename = 'top_sponsors.png'
                plt.savefig(filename, dpi=300, bbox_inches='tight')
                plt.close()
                viz_files.append(filename)
                self.memory.log(f"{self.name}: Generated {filename}")
            
            state["final_report"]["visualizations_generated"] = viz_files
            state["messages"].append(f"{self.name}: Generated {len(viz_files)} visualizations")
            
        except Exception as e:
            error_msg = f"{self.name}: Error generating visualizations - {str(e)}"
            self.memory.add_error(error_msg)
            state["messages"].append(error_msg)
        
        state["next_step"] = "complete"
        return state
    
    def display_results(self, state: AgentState):
        """Display final results to user"""
        self.memory.log(f"{self.name}: Displaying results")
        
        report = state["final_report"]
        
        print("\n" + "="*80)
        print("Entropy Query Research Report")
        print("="*80)
        
        print(f"\nExecutive Summary")
        print("-" * 80)
        print(report.get("executive_summary", "No summary available"))
        
        print(f"\n\nClinical Trial Analysis")
        print("-" * 80)
        clinical = report.get("clinical_trials_analysis", {})
        print(f"Total Studies Found: {clinical.get('total_studies', 0)}")
        
        if "phase_distribution" in clinical:
            print("\nPhase Distribution:")
            for phase, count in clinical["phase_distribution"].items():
                print(f"  • {phase}: {count} trials")
        
        if "status_distribution" in clinical:
            print("\nStatus Distribution:")
            for status, count in clinical["status_distribution"].items():
                print(f"  • {status}: {count} trials")
        
        if "enrollment_stats" in clinical and clinical["enrollment_stats"]:
            print("\nEnrollment Statistics:")
            stats = clinical["enrollment_stats"]
            print(f"  • Mean: {stats.get('mean', 0):.0f} participants")
            print(f"  • Range: {stats.get('min', 0)} - {stats.get('max', 0)}")
            print(f"  • Total: {stats.get('total', 0)} participants")
        
        if "sponsor_profiles" in clinical:
            print("\nTop Sponsors:")
            for i, (sponsor, count) in enumerate(list(clinical["sponsor_profiles"].items())[:5], 1):
                print(f"  {i}. {sponsor}: {count} trials")
        
        print(f"\n\nResearch Insights")
        print("-" * 80)
        research = report.get("research_insights", {})
        
        if "condition_research" in research:
            cond_research = research["condition_research"]
            if "analysis" in cond_research:
                print("\nCondition Analysis:")
                print(cond_research["analysis"][:500] + "..." if len(cond_research["analysis"]) > 500 else cond_research["analysis"])
        
        if "outcome_analysis" in research:
            outcome = research["outcome_analysis"]
            if "outcome_analysis" in outcome:
                print("\n\nOutcome Analysis:")
                print(outcome["outcome_analysis"][:500] + "..." if len(outcome["outcome_analysis"]) > 500 else outcome["outcome_analysis"])
        
        print(f"\n\nRecommendations")
        print("-" * 80)
        recommendations = report.get("recommendations", [])
        for i, rec in enumerate(recommendations, 1):
            print(f"{i}. {rec}")
        
        print(f"\n\nVisualizations")
        print("-" * 80)
        viz_files = report.get("visualizations_generated", [])
        if viz_files:
            print(f"Generated {len(viz_files)} visualization(s):")
            for viz in viz_files:
                print(f"  • {viz}")
        else:
            print("No visualizations generated")
        
        print(f"\n\nExecution Logs")
        print("-" * 80)
        for log in self.memory.execution_log[-10:]:  # Last 10 entries
            print(f"  {log}")
        
        if self.memory.errors:
            print(f"\n\n!Errors")
            print("-" * 80)
            for error in self.memory.errors:
                print(f"  {error}")
        
        print("\n" + "="*80)
        print(f"Report generated at: {report.get('timestamp', 'N/A')}")
        print("="*80 + "\n")


# Workflow definition using langgraph

def create_workflow(memory: GlobalMemory) -> StateGraph:
    """Create the multi-agent workflow"""
    
    master = MasterAgent(memory)
    
    # Define the workflow graph
    workflow = StateGraph(AgentState)
    
    # Add nodes
    workflow.add_node("analyze", master.analyze_query)
    workflow.add_node("coordinate", master.coordinate_workers)
    workflow.add_node("synthesize", master.synthesize_results)
    workflow.add_node("visualize", master.generate_visualizations)
    
    # Define edges
    workflow.set_entry_point("analyze")
    workflow.add_edge("analyze", "coordinate")
    workflow.add_edge("coordinate", "synthesize")
    workflow.add_edge("synthesize", "visualize")
    workflow.add_edge("visualize", END)
    
    return workflow.compile()


# Main Execution

def main():
    """Main execution function"""
    
    print("Entropy clinical trials intelligence multi-agent system")
    
    # Initialize global memory
    memory = GlobalMemory()
    
    # Get user query
    user_query = input("Enter your clinical trials query: ").strip()
    
    if not user_query:
        user_query = "Analyze clinical trials for cancer immunotherapy"
        print(f"Using default query: {user_query}")
    
    memory.user_query = user_query
    
    # Initialize state
    initial_state: AgentState = {
        "messages": [],
        "user_query": user_query,
        "query_analysis": {},
        "clinical_data": {},
        "research_data": {},
        "final_report": {},
        "next_step": "start",
        "memory": memory
    }
    
    # Create and run workflow
    print("\nStarting multi-agent workflow...\n")
    
    workflow = create_workflow(memory)
    master = MasterAgent(memory)
    
    try:
        # Execute workflow
        final_state = workflow.invoke(initial_state)
        
        # Display results
        master.display_results(final_state)
        
        # Save report to file
        report_filename = f"clinical_trials_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        with open(report_filename, 'w') as f:
            json.dump(final_state["final_report"], f, indent=2, default=str)
        
        print(f"\nFull report saved to: {report_filename}")
        
    except Exception as e:
        print(f"\nError during execution: {str(e)}")
        memory.add_error(str(e))
        
        if memory.errors:
            print("\nError log:")
            for error in memory.errors:
                print(f"  {error}")


if __name__ == "__main__":
    main()
