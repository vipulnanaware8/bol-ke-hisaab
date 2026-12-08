// The same credit sale in all three supported languages. A shared example only fills the input.
export const COUNTER_PHRASES = [
  {
    id: 'hinglish',
    label: 'Hinglish',
    lang: 'hi-Latn',
    phrase: 'Ramesh ne do kilo cheeni udhaar liya',
  },
  { id: 'hi', label: 'हिंदी', lang: 'hi', phrase: 'रमेश ने दो किलो चीनी उधार ली' },
  { id: 'mr', label: 'मराठी', lang: 'mr', phrase: 'रमेशने दोन किलो साखर उधार घेतली' },
];

export function sharedExample(search) {
  const params = new URLSearchParams(search);
  if (params.has('tour')) return '';
  return COUNTER_PHRASES.find(({ id }) => id === params.get('example'))?.phrase ?? '';
}
