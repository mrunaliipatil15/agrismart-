const API_KEY = "579b464db66ec23bdd0000011ffb612cadd74fd96614900c4bc29700";

export const getAllMandiData = async () => {
  const res = await fetch(
    `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${API_KEY}&format=json&limit=100`
  );

  const data = await res.json();
  return data.records;
};