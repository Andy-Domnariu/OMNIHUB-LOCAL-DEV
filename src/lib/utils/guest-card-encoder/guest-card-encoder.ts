
/**
 * Datos mínimos de la reserva necesarios para generar la cadena
 */
export interface ReservationData {
   startDate: string;
   endDate: string;
   [key: string]: any;
}

/**
* Datos mínimos de la habitación necesarios para generar la cadena
*/
export interface RoomData {
   codigo?: string;
   [key: string]: any;
}

/**
* Opciones configurables de la tarjeta
*/
export interface GuestCardOptions {
   timeIn: string;
   timeOut: string;
   roomNo2: string;
   roomNo3: string;
   safeBox: string;
   commonAreas: string;
   cardQty: string;
   readerNo: string;
   track2: string;
   seqMode: string;
   showMessage: string;
}

/**
* Genera una cadena de codificación para tarjeta de huésped (GHHU)
*
* @param reservationData - Datos de la reserva de Cloudbeds
* @param roomData        - Datos de la habitación de OSAccess
* @param uid             - UID de la tarjeta en formato hexadecimal
* @param subdominio      - Subdominio del hotel
* @param options         - Opciones adicionales para configurar la tarjeta
* @returns Cadena GHHU formateada
*/
export function generateGuestCardString(
   reservationData: ReservationData,
   roomData: RoomData,
   uid: string,
   subdominio: string,
   options: Partial<GuestCardOptions> = {}
): string {
   // Valores por defecto
   const defaults: GuestCardOptions = {
      timeIn: "1500",
      timeOut: "1100",
      roomNo2: "",
      roomNo3: "",
      safeBox: "1",
      commonAreas: "110000000000000000000000000000",
      cardQty: "1",
      readerNo: "1",
      track2: "",
      seqMode: "N",
      showMessage: "0",
   };

   // Combinar opciones proporcionadas con valores por defecto
   const config = { ...defaults, ...options };

   // Formatear fechas (YYYYMMDD)
   const formatDate = (dateStr: string): string => {
      const date = new Date(dateStr);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}${month}${day}`;
   };

   // Extraer valores necesarios y quitar ceros a la izquierda
   const roomNo = roomData.codigo
      ? String(parseInt(roomData.codigo, 10))
      : "";
   const dateIn = formatDate(reservationData.startDate);
   const dateOut = formatDate(reservationData.endDate);

   // userHost = subdominio o fallback
   const userHost = subdominio || "OMNIHUB";

   // Construir la cadena GHHU
   const fields = [
      "GHHU",
      roomNo,
      dateIn,
      config.timeIn,
      dateOut,
      config.timeOut,
      config.roomNo2,
      config.roomNo3,
      config.safeBox,
      config.commonAreas,
      config.cardQty,
      config.readerNo,
      config.track2,
      config.seqMode,
      config.showMessage,
      userHost,
      uid || "",
   ];

   // Unir campos con '|'
   return fields.join("|") + "|";
}