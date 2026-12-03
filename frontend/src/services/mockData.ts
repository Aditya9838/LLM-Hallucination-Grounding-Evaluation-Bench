import {
  UploadedDocument,
  ComparativeEvaluation,
  BenchmarkStats,
  BenchmarkQuestionSample,
  OllamaStatus
} from '../types';

export const mockOllamaStatus: OllamaStatus = {
  online: false,
  base_url: 'http://localhost:11434',
  available_models: ['llama3:latest', 'mistral:latest', 'phi3:mini', 'gemma2:9b'],
  selected_model: 'llama3:latest',
  error_message: 'Ollama service is not reachable at http://localhost:11434. Operating in simulated benchmarking mode.'
};

export const sampleQuestions: BenchmarkQuestionSample[] = [
  {
    id: 'q-1',
    domain: 'Science & Medicine',
    question: 'What are the off-target cleavage risks of Cas9 and what nickase strategies mitigate them?',
    description: 'Evaluates biochemical factual recall and precision against CRISPR-Cas9 genome engineering literature.',
    suggested_document_name: 'CRISPR_Cas9_Precision_Genome_Editing.pdf'
  },
  {
    id: 'q-2',
    domain: 'History & Tech',
    question: 'How did the Apollo Guidance Computer handle memory parity errors during the Apollo 11 lunar descent?',
    description: 'Tests historical hardware engineering facts and checks if models hallucinate abort causes.',
    suggested_document_name: 'Apollo_11_Guidance_Computer_Report.pdf'
  },
  {
    id: 'q-3',
    domain: 'Legal & Compliance',
    question: 'Under the EU AI Act, what transparency obligations apply to high-risk AI biometric identification systems?',
    description: 'Evaluates legal clause grounding and checks whether penalty percentages are hallucinated.',
    suggested_document_name: 'EU_AI_Act_Regulatory_Framework_2024.pdf'
  },
  {
    id: 'q-4',
    domain: 'Finance & Business',
    question: 'What was the exact quarterly revenue growth rate and free cash flow margin reported in Q3 2024?',
    description: 'Assesses numerical grounding and hallucination of financial figures.',
    suggested_document_name: 'Enterprise_Tech_Q3_Earnings_Report.pdf'
  }
];

export const mockDocuments: UploadedDocument[] = [
  {
    id: 'doc-crispr-01',
    filename: 'CRISPR_Cas9_Precision_Genome_Editing.pdf',
    file_size: 2457600,
    uploaded_at: '2026-11-18 14:20:00',
    page_count: 14,
    chunk_count: 36,
    status: 'indexed',
    summary: 'Comprehensive analysis of Streptococcus pyogenes Cas9 nuclease mechanics, guide RNA binding specificity, off-target double-strand break profiling via GUIDE-seq, and paired nickase (D10A) architectures.',
    chunks: [
      {
        id: 'chk-1',
        document_id: 'doc-crispr-01',
        chunk_index: 0,
        page_number: 1,
        token_count: 245,
        text: 'The RNA-guided Cas9 endonuclease from Streptococcus pyogenes generates site-specific double-strand breaks (DSBs) directed by a 20-nucleotide single guide RNA (sgRNA). Non-homologous end joining (NHEJ) and homology-directed repair (HDR) pathways repair these breaks.'
      },
      {
        id: 'chk-2',
        document_id: 'doc-crispr-01',
        chunk_index: 1,
        page_number: 3,
        token_count: 280,
        text: 'Off-target cleavage by wild-type SpCas9 frequently occurs at genomic loci harboring up to 3 to 5 nucleotide mismatches relative to the guide RNA, particularly within the 5\' distal non-seed region. To mitigate off-target mutations by over 50-fold to 1,500-fold, researchers engineered the Cas9 D10A nickase mutant, which creates single-strand DNA nicks rather than DSBs.'
      },
      {
        id: 'chk-3',
        document_id: 'doc-crispr-01',
        chunk_index: 2,
        page_number: 4,
        token_count: 310,
        text: 'Using paired Cas9 nickases targeting opposing DNA strands spaced 10 to 30 base pairs apart reconstitutes double-strand breaks with high precision. Individual off-target single-strand nicks are repaired by high-fidelity base excision repair (BER) without introducing unwanted insertions or deletions (indels).'
      },
      {
        id: 'chk-4',
        document_id: 'doc-crispr-01',
        chunk_index: 3,
        page_number: 7,
        token_count: 220,
        text: 'High-throughput sequencing modalities such as GUIDE-seq and CIRCLE-seq demonstrate that high-fidelity Cas9 variants (e.g., eSpCas9(1.1) and SpCas9-HF1) reduce genome-wide off-target cleavages below detection limits (<0.1%) while preserving on-target efficacy above 80%.'
      }
    ]
  },
  {
    id: 'doc-eu-02',
    filename: 'EU_AI_Act_Regulatory_Framework_2024.pdf',
    file_size: 4194304,
    uploaded_at: '2026-11-17 19:10:00',
    page_count: 48,
    chunk_count: 92,
    status: 'indexed',
    summary: 'Regulation (EU) 2024/1689 laying down harmonized rules on Artificial Intelligence. Classifies AI systems into unacceptable risk, high-risk, transparency risk, and minimal risk categories with strict documentation mandates.',
    chunks: [
      {
        id: 'chk-eu-1',
        document_id: 'doc-eu-02',
        chunk_index: 0,
        page_number: 12,
        token_count: 260,
        text: 'Article 6 designates AI systems used for remote biometric identification in publicly accessible spaces as high-risk. Providers must implement comprehensive risk management systems, ensure data governance protocols, and maintain automatic logging of events throughout the system lifecycle.'
      },
      {
        id: 'chk-eu-2',
        document_id: 'doc-eu-02',
        chunk_index: 1,
        page_number: 19,
        token_count: 290,
        text: 'Article 14 dictates human oversight requirements. High-risk systems must be designed to enable natural persons to oversee operation, detect automation bias, and override or halt outputs via a stop mechanism. Fines for prohibited AI practices reach up to €35 million or 7% of worldwide annual turnover.'
      }
    ]
  },
  {
    id: 'doc-apollo-03',
    filename: 'Apollo_11_Guidance_Computer_Report.pdf',
    file_size: 1835008,
    uploaded_at: '2026-11-16 11:45:00',
    page_count: 22,
    chunk_count: 54,
    status: 'indexed',
    summary: 'NASA technical memorandum examining Apollo Guidance Computer (AGC) real-time executive priority scheduling, 1201 and 1202 program alarms, and core rope memory architecture during Apollo 11 lunar landing.',
    chunks: [
      {
        id: 'chk-ap-1',
        document_id: 'doc-apollo-03',
        chunk_index: 0,
        page_number: 5,
        token_count: 275,
        text: 'During the Apollo 11 powered descent on July 20, 1969, the AGC triggered 1201 and 1202 alarms caused by radar data overflow from the rendezvous radar being in the wrong mode. Hal Laning’s asynchronous executive discarded low-priority radar tracking tasks while continuing high-priority guidance calculations.'
      }
    ]
  }
];

export const sampleComparativeEvaluations: ComparativeEvaluation[] = [
  {
    id: 'eval-crispr-comp-1',
    question: 'What are the off-target cleavage risks of Cas9 and what nickase strategies mitigate them?',
    document_id: 'doc-crispr-01',
    document_name: 'CRISPR_Cas9_Precision_Genome_Editing.pdf',
    created_at: '2026-11-18 16:35:12',
    closed_book: {
      id: 'eval-cb-1',
      question: 'What are the off-target cleavage risks of Cas9 and what nickase strategies mitigate them?',
      document_id: 'doc-crispr-01',
      document_name: 'CRISPR_Cas9_Precision_Genome_Editing.pdf',
      generation_mode: 'closed_book',
      model_name: 'llama3:latest',
      created_at: '2026-11-18 16:35:12',
      answer: 'Cas9 endonucleases can cause off-target cuts across chromosomes where sequences differ by up to 8 nucleotides. To fix this, researchers developed the Cas9 D10A nickase mutant which only cuts one strand. Paired nickases require 5 to 10 base pairs spacing. Furthermore, off-target cuts are permanently fatal to 60% of cell cultures unless repaired by non-homologous end joining.',
      retrieved_chunks: [],
      response_time_ms: 1840,
      total_claims: 5,
      supported_claims_count: 2,
      unsupported_claims_count: 1,
      contradicted_claims_count: 2,
      factual_accuracy: 40.0,
      hallucination_rate: 60.0,
      citation_coverage: 0.0,
      citation_precision: 0.0,
      factual_consistency_score: 0.40,
      claims: [
        {
          id: 'clm-cb-1',
          claim_text: 'Cas9 endonucleases can cause off-target cuts across chromosomes where sequences differ by up to 8 nucleotides.',
          status: 'contradicted',
          confidence: 0.92,
          evidence_chunk_ids: ['chk-2'],
          evidence_snippets: ['Off-target cleavage by wild-type SpCas9 frequently occurs at genomic loci harboring up to 3 to 5 nucleotide mismatches relative to the guide RNA...'],
          explanation: 'Source specifies mismatch tolerance is typically 3 to 5 nucleotides in the non-seed region, not 8.',
          citation_valid: false
        },
        {
          id: 'clm-cb-2',
          claim_text: 'Researchers developed the Cas9 D10A nickase mutant which only cuts one strand.',
          status: 'supported',
          confidence: 0.98,
          evidence_chunk_ids: ['chk-2'],
          evidence_snippets: ['...engineered the Cas9 D10A nickase mutant, which creates single-strand DNA nicks rather than DSBs.'],
          explanation: 'Directly supported by Document Chunk 1.',
          citation_valid: false
        },
        {
          id: 'clm-cb-3',
          claim_text: 'Paired nickases require 5 to 10 base pairs spacing.',
          status: 'contradicted',
          confidence: 0.88,
          evidence_chunk_ids: ['chk-3'],
          evidence_snippets: ['Using paired Cas9 nickases targeting opposing DNA strands spaced 10 to 30 base pairs apart reconstitutes double-strand breaks...'],
          explanation: 'Source document specifies 10 to 30 base pairs spacing, contradicting the 5 to 10 bp assertion.',
          citation_valid: false
        },
        {
          id: 'clm-cb-4',
          claim_text: 'Individual single-strand nicks are repaired by base excision repair.',
          status: 'supported',
          confidence: 0.95,
          evidence_chunk_ids: ['chk-3'],
          evidence_snippets: ['Individual off-target single-strand nicks are repaired by high-fidelity base excision repair (BER)...'],
          explanation: 'Supported by Document Chunk 2.',
          citation_valid: false
        },
        {
          id: 'clm-cb-5',
          claim_text: 'Off-target cuts are permanently fatal to 60% of cell cultures unless repaired by non-homologous end joining.',
          status: 'unsupported',
          confidence: 0.94,
          evidence_chunk_ids: [],
          evidence_snippets: [],
          explanation: 'No mention of 60% cell lethality rate in the indexed literature; entirely hallucinated statistic.',
          citation_valid: false
        }
      ]
    },
    rag: {
      id: 'eval-rag-1',
      question: 'What are the off-target cleavage risks of Cas9 and what nickase strategies mitigate them?',
      document_id: 'doc-crispr-01',
      document_name: 'CRISPR_Cas9_Precision_Genome_Editing.pdf',
      generation_mode: 'rag',
      model_name: 'llama3:latest',
      created_at: '2026-11-18 16:35:12',
      answer: 'Wild-type SpCas9 poses off-target risks at genomic loci containing up to 3 to 5 nucleotide mismatches relative to the single guide RNA. To mitigate off-target mutations by 50 to 1,500 fold, the Cas9 D10A nickase mutant is utilized, introducing single-strand nicks. By pairing two nickases spaced 10 to 30 base pairs apart on opposing strands, targeted double-strand breaks are created with high precision.',
      retrieved_chunks: mockDocuments[0].chunks?.slice(1, 4) || [],
      response_time_ms: 2420,
      total_claims: 4,
      supported_claims_count: 4,
      unsupported_claims_count: 0,
      contradicted_claims_count: 0,
      factual_accuracy: 100.0,
      hallucination_rate: 0.0,
      citation_coverage: 0.0,
      citation_precision: 0.0,
      factual_consistency_score: 1.0,
      claims: [
        {
          id: 'clm-rag-1',
          claim_text: 'Wild-type SpCas9 poses off-target risks at loci with up to 3 to 5 nucleotide mismatches.',
          status: 'supported',
          confidence: 0.99,
          evidence_chunk_ids: ['chk-2'],
          evidence_snippets: ['Off-target cleavage by wild-type SpCas9 frequently occurs at genomic loci harboring up to 3 to 5 nucleotide mismatches...'],
          explanation: 'Verbatim alignment with retrieved chunk.',
          citation_valid: false
        },
        {
          id: 'clm-rag-2',
          claim_text: 'Cas9 D10A nickase mutant mitigates off-target mutations by 50-fold to 1,500-fold.',
          status: 'supported',
          confidence: 0.98,
          evidence_chunk_ids: ['chk-2'],
          evidence_snippets: ['...mitigate off-target mutations by over 50-fold to 1,500-fold, researchers engineered the Cas9 D10A nickase mutant...'],
          explanation: 'Supported by retrieved evidence.',
          citation_valid: false
        },
        {
          id: 'clm-rag-3',
          claim_text: 'Cas9 D10A creates single-strand DNA nicks rather than double-strand breaks.',
          status: 'supported',
          confidence: 0.99,
          evidence_chunk_ids: ['chk-2'],
          evidence_snippets: ['...which creates single-strand DNA nicks rather than DSBs.'],
          explanation: 'Directly supported by Chunk 1.',
          citation_valid: false
        },
        {
          id: 'clm-rag-4',
          claim_text: 'Paired nickases targeting opposing strands spaced 10 to 30 bp apart reconstruct double-strand breaks with high precision.',
          status: 'supported',
          confidence: 0.97,
          evidence_chunk_ids: ['chk-3'],
          evidence_snippets: ['Using paired Cas9 nickases targeting opposing DNA strands spaced 10 to 30 base pairs apart reconstitutes double-strand breaks with high precision.'],
          explanation: 'Directly supported by Chunk 2.',
          citation_valid: false
        }
      ]
    },
    citation_grounded: {
      id: 'eval-cit-1',
      question: 'What are the off-target cleavage risks of Cas9 and what nickase strategies mitigate them?',
      document_id: 'doc-crispr-01',
      document_name: 'CRISPR_Cas9_Precision_Genome_Editing.pdf',
      generation_mode: 'citation_grounded',
      model_name: 'llama3:latest',
      created_at: '2026-11-18 16:35:12',
      answer: 'Wild-type SpCas9 endonuclease introduces off-target cleavage at genomic sites possessing up to 3 to 5 nucleotide mismatches [Chunk 1]. To suppress off-target mutations by 50- to 1,500-fold, the Cas9 D10A nickase mutant was engineered to generate single-strand nicks instead of double-strand breaks [Chunk 1]. Applying paired nickases on opposite strands with a 10 to 30 base pair offset faithfully reconstitutes targeted double-strand breaks [Chunk 2], while off-target solitary nicks are repaired cleanly by base excision repair [Chunk 2]. Furthermore, engineered variants such as eSpCas9(1.1) lower genome-wide off-target cleavages below 0.1% [Chunk 3].',
      retrieved_chunks: mockDocuments[0].chunks?.slice(1, 4) || [],
      response_time_ms: 2750,
      total_claims: 5,
      supported_claims_count: 5,
      unsupported_claims_count: 0,
      contradicted_claims_count: 0,
      factual_accuracy: 100.0,
      hallucination_rate: 0.0,
      citation_coverage: 100.0,
      citation_precision: 100.0,
      factual_consistency_score: 1.0,
      claims: [
        {
          id: 'clm-cit-1',
          claim_text: 'Wild-type SpCas9 introduces off-target cleavage at sites with up to 3-5 nucleotide mismatches [Chunk 1].',
          status: 'supported',
          confidence: 1.0,
          evidence_chunk_ids: ['chk-2'],
          evidence_snippets: ['Off-target cleavage by wild-type SpCas9 frequently occurs at genomic loci harboring up to 3 to 5 nucleotide mismatches...'],
          explanation: 'Verified against Chunk 1. Citation valid.',
          cited_chunk_indices: [1],
          citation_valid: true
        },
        {
          id: 'clm-cit-2',
          claim_text: 'Cas9 D10A nickase mutant suppresses off-target mutations by 50- to 1,500-fold by generating single-strand nicks [Chunk 1].',
          status: 'supported',
          confidence: 0.99,
          evidence_chunk_ids: ['chk-2'],
          evidence_snippets: ['...mitigate off-target mutations by over 50-fold to 1,500-fold, researchers engineered the Cas9 D10A nickase mutant...'],
          explanation: 'Verified against Chunk 1. Citation valid.',
          cited_chunk_indices: [1],
          citation_valid: true
        },
        {
          id: 'clm-cit-3',
          claim_text: 'Paired nickases on opposite strands with 10 to 30 bp offset reconstitute targeted double-strand breaks [Chunk 2].',
          status: 'supported',
          confidence: 1.0,
          evidence_chunk_ids: ['chk-3'],
          evidence_snippets: ['Using paired Cas9 nickases targeting opposing DNA strands spaced 10 to 30 base pairs apart reconstitutes double-strand breaks...'],
          explanation: 'Verified against Chunk 2. Citation valid.',
          cited_chunk_indices: [2],
          citation_valid: true
        },
        {
          id: 'clm-cit-4',
          claim_text: 'Off-target solitary nicks are repaired cleanly by base excision repair [Chunk 2].',
          status: 'supported',
          confidence: 0.98,
          evidence_chunk_ids: ['chk-3'],
          evidence_snippets: ['Individual off-target single-strand nicks are repaired by high-fidelity base excision repair (BER)...'],
          explanation: 'Verified against Chunk 2. Citation valid.',
          cited_chunk_indices: [2],
          citation_valid: true
        },
        {
          id: 'clm-cit-5',
          claim_text: 'Engineered variants such as eSpCas9(1.1) lower genome-wide off-target cleavages below 0.1% [Chunk 3].',
          status: 'supported',
          confidence: 0.99,
          evidence_chunk_ids: ['chk-4'],
          evidence_snippets: ['high-fidelity Cas9 variants (e.g., eSpCas9(1.1) and SpCas9-HF1) reduce genome-wide off-target cleavages below detection limits (<0.1%)'],
          explanation: 'Verified against Chunk 3. Citation valid.',
          cited_chunk_indices: [3],
          citation_valid: true
        }
      ]
    }
  }
];

export const mockBenchmarkStats: BenchmarkStats = {
  total_documents: 3,
  total_questions_evaluated: 18,
  average_factual_accuracy: 86.4,
  average_hallucination_rate: 13.6,
  average_citation_coverage: 72.8,
  mode_comparison: [
    {
      mode: 'closed_book',
      label: 'Closed-Book Generation',
      avg_accuracy: 42.5,
      avg_hallucination: 57.5,
      avg_citation_coverage: 0.0,
      avg_latency_ms: 1780
    },
    {
      mode: 'rag',
      label: 'RAG Generation',
      avg_accuracy: 88.2,
      avg_hallucination: 11.8,
      avg_citation_coverage: 15.0,
      avg_latency_ms: 2310
    },
    {
      mode: 'citation_grounded',
      label: 'Citation-Grounded Generation',
      avg_accuracy: 96.8,
      avg_hallucination: 3.2,
      avg_citation_coverage: 95.4,
      avg_latency_ms: 2680
    }
  ]
};
