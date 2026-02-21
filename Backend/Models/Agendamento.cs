using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BarberStock.Models;

public class Agendamento
{
    [Key]
    public int Id { get; set; }

    public int? ClienteId { get; set; }

    [MaxLength(100)]
    public string? NomeCliente { get; set; }

    [MaxLength(20)]
    public string? TelefoneCliente { get; set; }

    [Required]
    public DateTime DataHora { get; set; }

    [Required]
    [MaxLength(50)]
    public string Servico { get; set; } = string.Empty; // Corte, Barba, Combo

    [Column(TypeName = "decimal(10,2)")]
    public decimal Valor { get; set; }

    [MaxLength(20)]
    public string Status { get; set; } = "Agendado"; // Agendado, Concluido, Cancelado

    [MaxLength(500)]
    public string? Observacoes { get; set; }

    public DateTime DataCriacao { get; set; } = DateTime.UtcNow;
}
