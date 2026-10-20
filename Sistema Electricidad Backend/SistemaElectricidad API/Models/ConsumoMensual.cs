namespace SistemaElectricidad_API.Models
{

    public class ConsumoMensual
    {
        public int Id { get; set; }
        public int SuministroId { get; set; }
        public Suministro? Suministro { get; set; }
        public int Anio { get; set; }
        public int Mes { get; set; }
        public decimal KilovatiosHora { get; set; } // kWh consumidos
        public decimal CostoEstimado { get; set; }
    }
 

}
