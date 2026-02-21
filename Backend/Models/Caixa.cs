using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace BarberStock.Models;

public class Caixa
{
    [Key]
    public int Id { get; set; }

    public DateTime DataAbertura { get; set; } = DateTime.UtcNow;
    public DateTime? DataFechamento { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal SaldoInicial { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal SaldoFinal { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal TotalVendas { get; set; }

    public string Status { get; set; } = "Aberto"; // Aberto, Fechado

    [MaxLength(500)]
    public string? Observacoes { get; set; }

    public ICollection<Venda> Vendas { get; set; } = new List<Venda>();
}

public class Venda
{
    [Key]
    public int Id { get; set; }

    public int CaixaId { get; set; }
    [JsonIgnore]
    public Caixa? Caixa { get; set; }

    public int? ClienteId { get; set; }
    [MaxLength(100)]
    public string? NomeCliente { get; set; }

    public DateTime DataVenda { get; set; } = DateTime.UtcNow;

    [Column(TypeName = "decimal(10,2)")]
    public decimal Total { get; set; }

    [MaxLength(50)]
    public string FormaPagamento { get; set; } = "Dinheiro"; // Dinheiro, Cartão, Pix

    [MaxLength(500)]
    public string? Observacoes { get; set; }

    public ICollection<ItemVenda> Itens { get; set; } = new List<ItemVenda>();
}

public class ItemVenda
{
    [Key]
    public int Id { get; set; }

    public int VendaId { get; set; }
    [JsonIgnore]
    public Venda? Venda { get; set; }

    public int ProdutoId { get; set; }
    public Produto? Produto { get; set; }

    [MaxLength(100)]
    public string NomeProduto { get; set; } = string.Empty;

    public int Quantidade { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal PrecoUnitario { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal Subtotal { get; set; }
}
