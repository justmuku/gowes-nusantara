// Jam server untuk acara yang mengikuti tanggal. Dipanggil dari web dan APK, jadi boleh dibuka dari alamat mana pun.
export function GET() { return new Response(JSON.stringify({ t: Date.now() }), { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' } }); }
