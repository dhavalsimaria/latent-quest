import { flow } from '../dsl';

export const ragFlows = [
  flow(
    'rag-two-phase',
    'Two pipelines, one vector database',
    'Ingestion runs ahead of time and writes vectors. The query pipeline runs on every question and reads them. They meet only at the vector database.',
    {
      lanes: [
        ['ingest', 'Ingestion · offline'],
        ['query', 'Query · per question'],
      ],
      nodes: [
        ['docs', 'Policy documents', 'external', 0, 0, 'Source of truth: chargeback rules, product terms, runbooks. Each carries an owner and a version.', { lane: 'ingest' }],
        ['chunk', 'Parse and chunk', 'service', 1, 0, 'Extracts text and splits it into passages small enough to retrieve precisely and large enough to stand alone.', { lane: 'ingest', term: 'chunk' }],
        ['embed1', 'Embedding model', 'model', 2, 0, 'Turns each chunk into a vector. The same model version must embed queries, or distances mean nothing.', { lane: 'ingest', term: 'embedding' }],
        ['vdb', 'Vector database', 'store', 3, 1, 'Holds vector, chunk text and metadata (source, version, access group). Answers nearest-neighbour queries.', { term: 'vector database' }],
        ['user', 'Support agent', 'actor', 0, 2, 'Asks: "How long does a merchant have to answer a chargeback?"', { lane: 'query' }],
        ['embed2', 'Embed the question', 'model', 1, 2, 'Same embedding model and version as ingestion.', { lane: 'query', term: 'embedding' }],
        ['search', 'Top-k search', 'service', 2, 2, 'Finds the k stored vectors closest to the question vector, after applying access filters.', { lane: 'query', term: 'top-k' }],
        ['prompt', 'Build the prompt', 'service', 3, 2, 'Question, the k chunks with their sources, and an instruction to answer only from them.', { lane: 'query', term: 'grounding' }],
        ['llm', 'Language model', 'model', 4, 2, 'Writes the answer from the supplied chunks and cites them.', { lane: 'query', term: 'LLM' }],
      ],
      edges: [
        'data:docs>chunk|text',
        'data:chunk>embed1|chunks',
        'data:embed1>vdb|vectors',
        'user>embed2|question',
        'embed2>search|vector',
        'data:search>vdb|nearest',
        'data:vdb>prompt|k chunks',
        'control:search>prompt|filters',
        'prompt>llm|context',
      ],
      steps: [
        ['Collect', 'A document is published or changed. Ingestion picks it up; nothing waits on a user.', 'docs chunk'],
        ['Chunk', 'The text is split into passages. A bad split here cannot be repaired later.', 'chunk embed1'],
        ['Store', 'Each chunk is embedded and written with its text and metadata.', 'embed1 vdb'],
        ['Ask', 'At query time the question is embedded with the same model.', 'user embed2'],
        ['Retrieve', 'Search returns the k closest chunks the asker is allowed to read.', 'embed2 search vdb'],
        ['Ground', 'The chunks go into the prompt with their sources.', 'vdb prompt'],
        ['Answer', 'The model answers from those chunks and cites them. If they do not contain the answer, it says so.', 'prompt llm'],
      ],
    },
  ),
];
