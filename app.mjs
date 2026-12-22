export const title = 'Enterprise Knowledge Retrieval Assistant';
export const sample = {query:'How many days of annual leave are available?', topK:3, documents:[{id:'leave-policy',text:'Employees receive 24 days of annual leave per calendar year. Leave requires manager approval.'},{id:'expenses',text:'Expense claims require itemized receipts. Submit expenses within 30 days.'},{id:'security',text:'Report lost devices to the security team immediately.'}]};
const tokenize = text => text.toLowerCase().normalize('NFKC').match(/[\p{L}\p{N}]+/gu) || [];
export function run(input) {
  if (!input || typeof input.query !== 'string' || !input.query.trim() || input.query.length > 2000) throw new Error('query must be a nonempty string of at most 2000 characters.');
  if (!Array.isArray(input.documents) || !input.documents.length || input.documents.length > 100) throw new Error('Provide 1–100 documents.');
  const topK = input.topK ?? 3;
  if (!Number.isInteger(topK) || topK < 1 || topK > 10) throw new Error('topK must be an integer from 1 to 10.');
  const ids = new Set(), chunks = [];
  for (const doc of input.documents) {
    if (!doc || typeof doc.id !== 'string' || !doc.id.trim() || ids.has(doc.id) || typeof doc.text !== 'string' || !doc.text.trim() || doc.text.length > 20000) throw new Error('Each document needs a unique nonempty id and text (at most 20000 characters).');
    ids.add(doc.id);
    // Overlapping word windows retain source provenance for every result.
    const words = doc.text.split(/\s+/);
    for (let start = 0; start < words.length; start += 100) {
      const text = words.slice(start, start + 120).join(' '), tokens = tokenize(text);
      chunks.push({id:doc.id,chunk:start / 100,text,tokens});
      if (start + 120 >= words.length) break;
    }
  }
  const query = [...new Set(tokenize(input.query))].filter(t => !new Set(['how','many','the','a','an','is','are','of','to','in','do','what']).has(t));
  const averageLength = chunks.reduce((n,c) => n+c.tokens.length,0) / chunks.length || 1;
  const frequency = new Map(query.map(term => [term,chunks.filter(c=>c.tokens.includes(term)).length]));
  const results = chunks.map(chunk => {
    let score = 0;
    for (const term of query) {
      const tf = chunk.tokens.filter(t=>t===term).length, df = frequency.get(term);
      const idf = Math.log(1 + (chunks.length-df+0.5)/(df+0.5));
      score += idf * tf * 2.2 / (tf + 1.2 * (0.25 + 0.75 * chunk.tokens.length / averageLength));
    }
    return {documentId:chunk.id,chunk:chunk.chunk,score:Number(score.toFixed(5)),excerpt:chunk.text};
  }).filter(c=>c.score>0).sort((a,b)=>b.score-a.score).slice(0,topK);
  return {mode:'BM25 lexical retrieval with extractive answer; no generative model',answer:results[0]?.excerpt || 'No supporting passage found.',citations:results,chunkCount:chunks.length};
}
