using System.ComponentModel.DataAnnotations;

namespace BarberStock.Models;

public class Cliente
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Nome { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string Telefone { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? Email { get; set; }

    [MaxLength(200)]
    public string? Endereco { get; set; }

    [MaxLength(100)]
    public string? Cidade { get; set; }

    [MaxLength(2)]
    public string? Estado { get; set; }

    public DateTime DataCadastro { get; set; } = DateTime.UtcNow;

    // Relacionamento com agendamentos
    public ICollection<Agendamento> Agendamentos { get; set; } = new List<Agendamento>();
}
