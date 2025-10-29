import express from "express";
import cors from "cors";
import axios from "axios";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

type LD = {
  id?: number;
  filmName: string;
  rotationType: "CAV" | "CLV";
  region: string;
  lengthMinutes: number;
  videoFormat: "NTSC" | "PAL";
};

let ld: LD[] = [
  { id: 1, filmName: "La vida es bella", rotationType: "CAV", region: "Italia", lengthMinutes: 60, videoFormat: "NTSC"},
  { id: 2, filmName: "Tiburon", rotationType: "CLV",region: "EEUU", lengthMinutes: 58, videoFormat: "PAL"},
];

 app.get("/", (_req, res) => {
 res.json({
   message: "Ey, estás conectado"
 });
});

app.get("/ld", (_req, res) => {
  res.json(ld);
});

app.get("/ld/:id", (req, res) => {
 const idParams = req.params.id;
 const realId = Number(idParams);
 const buscado = ld.find((elem) => elem.id === realId);


 if (buscado) {
   res.json(buscado);
 } else {
   res.status(404).json({
     message: "LD no encontrado",
   });
 }
});

app.post("/ld", (req, res) => {

  const lastID = ld.at(-1)?.id;
  const newID = lastID ? lastID + 1 : 0;

  const newFIlName = req.body.filmName;
  const newRotationType = req.body.rotationType;
  const newRegion = req.body.region;
  const newLengthMinutes = req.body.lengthMinutes;
  const newVIdeoFormat = req.body.videoFormat;

   const newLD: LD = {
   id: newID,
   filmName: newFIlName,
   rotationType: newRotationType,
   region: newRegion,
   lengthMinutes: newLengthMinutes,
   videoFormat: newVIdeoFormat
 };


 if (
   newFIlName &&
   newRotationType &&
   typeof newFIlName === "string" &&
   typeof newRotationType === "string" &&
   typeof newRegion === "string" &&
   typeof newLengthMinutes === "number" &&
   typeof newVIdeoFormat === "string"
 ) {
   ld.push(newLD);
   res.status(201).json(newLD);
 } else {
   res.status(400).send("Cuerpo Wrong body for LD creation solicitud incorrecto para creación");
 }
});

app.put("/ld/:id", (req, res) => {
 const id = Number(req.params.id);

 const existe = ld.some((elem) => elem.id === id);

 if (!existe) {
    return res.status(404).json({ message: "LD no existente" });
  }

 ld = ld.map((elem) =>
   id === elem.id ? { ...elem, ...req.body } : elem
 );
 
  const actualizado = ld.find((elem) => elem.id === id); 
  res.status(200).json(actualizado);
});

app.delete("/ld/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = ld.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json;
  }

  const deleted = ld.splice(index, 1)[0];
  res.json(deleted);
});

const testApi = async () => {
  const baseURL = "http://localhost:3000";

  try {
    const respuestaGet = await axios.get(`${baseURL}/ld`);
    console.log("LDS iniciales:", respuestaGet.data);
    

    console.log("\n3) POST /ld (creando Shrek 2)");
    const respuestaPost = await axios.post(`${baseURL}/ld`, {
      
      filmName: "Shrek 2",
      rotationType: "CAV",
      region: "Muy Muy Lejano",
      lengthMinutes: 60,
      videoFormat: "NTSC"
    
    });

    const respuestaGet2 = await axios.get(`${baseURL}/ld`);
    console.log("LaserDisc creado:", respuestaGet2.data);

    await axios.put(`${baseURL}/ld/${respuestaPost.data.id}`, {
    region: "EEUU",
    lengthMinutes: 58,
    });
    console.log(`LD con id ${respuestaPost.data.id} modificado.`);

    const respuestaPostGet = await axios.get(`${baseURL}/ld`);
    console.log("LDS Post:", respuestaPostGet.data);

    await axios.delete(`${baseURL}/ld/${respuestaPost.data.id}`);
    console.log(`LD con id ${respuestaPost.data.id} eliminado.`);

    const respuestaGetFinal = await axios.get(`${baseURL}/ld`);
    console.log("LDS finales:", respuestaGetFinal.data);

  } catch (error) {
   console.log("Error en testApi:", error);
 }
}

app.listen(PORT, () => {
  console.log(`Servidor en http://localhost:${PORT}`);

  setTimeout(() => {
    testApi();
  }, 1000);
});
