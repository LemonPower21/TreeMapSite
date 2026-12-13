export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB.prepare(
      "SELECT id, lat, lng, specie, note, creato_il FROM alberi ORDER BY id DESC LIMIT 2000"
    ).all();

    return Response.json(results);
  } catch (error) {
    return Response.json({ error: "Errore nel recupero dei dati" }, { status: 500 });
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const data = await request.json();
    const lat = parseFloat(data.lat);
    const lng = parseFloat(data.lng);

    // Validazione coordinate geografiche reali
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return Response.json({ error: "Coordinate non valide" }, { status: 400 });
    }

    const specie = (data.specie || "Specie non specificata").toString().slice(0, 80);
    const note = (data.note || "").toString().slice(0, 300);

    await env.DB.prepare(
      "INSERT INTO alberi (lat, lng, specie, note) VALUES (?, ?, ?, ?)"
    )
      .bind(lat, lng, specie, note)
      .run();

    return Response.json({ success: true }, { status: 201 });
  } catch (error) {
    return Response.json({ error: "Errore nel salvataggio" }, { status: 500 });
  }
}