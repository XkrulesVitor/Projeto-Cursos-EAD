"""Motor transacional de pedidos com injeção de dependências para estoque e pagamento."""

from typing import Dict


# --- Exceções Customizadas ---
class InventoryShortageError(Exception):
    """Lançada quando não há estoque/vagas suficientes para um item."""
    pass


class PaymentFailedError(Exception):
    """Lançada quando o gateway de pagamento recusa ou falha na transação."""
    pass


class InvalidOrderError(Exception):
    """Lançada quando o pedido viola regras de negócio (ex.: carrinho vazio)."""
    pass


# --- Interfaces de Serviços Externos (Injetáveis / Mockáveis) ---
class InventoryService:
    def get_stock(self, product_id: str) -> int:
        """Consulta no banco de dados a quantidade disponível em estoque."""
        raise NotImplementedError("Real connection required")

    def decrement_stock(self, product_id: str, quantity: int):
        """Reduz no banco de dados o estoque após confirmação de pagamento."""
        raise NotImplementedError("Real connection required")


class PaymentGateway:
    def charge(self, amount: float, currency: str) -> bool:
        """Processa a cobrança no gateway externo (Stripe/PayPal/PIX)."""
        raise NotImplementedError("Real connection required")


# --- Regra de Negócio Principal ---
class Order:
    def __init__(
        self,
        inventory_service: InventoryService,
        payment_gateway: PaymentGateway,
        customer_email: str,
        is_vip: bool = False,
    ):
        self.inventory = inventory_service
        self.payment = payment_gateway
        self.customer_email = customer_email
        self.is_vip = is_vip
        self.items: Dict[str, Dict] = {}  # {product_id: {'price': float, 'qty': int}}
        self.is_paid = False
        self.status = "DRAFT"

    def add_item(self, product_id: str, price: float, quantity: int = 1):
        """Adiciona itens ao carrinho, rejeitando preços negativos ou quantidades inválidas."""
        if price < 0:
            raise ValueError("Price cannot be negative")
        if quantity <= 0:
            raise ValueError("Quantity must be greater than zero")

        if product_id in self.items:
            self.items[product_id]["qty"] += quantity
        else:
            self.items[product_id] = {"price": price, "qty": quantity}

    def remove_item(self, product_id: str):
        """Remove completamente um item do carrinho."""
        if product_id in self.items:
            del self.items[product_id]

    @property
    def total_price(self) -> float:
        """Calcula o total bruto antes dos descontos."""
        return sum(item["price"] * item["qty"] for item in self.items.values())

    def apply_discount(self) -> float:
        """
        Aplica a política de desconto do pedido:
        1. Clientes VIP recebem 20% OFF plano.
        2. Clientes regulares recebem 10% OFF quando o total é maior que 100.
        3. Caso contrário, não há desconto.
        """
        total = self.total_price

        if self.is_vip:
            return round(total * 0.8, 2)
        elif total > 100:
            return round(total * 0.9, 2)

        return round(total, 2)

    def checkout(self):
        """
        Orquestra o fluxo transacional de checkout:
        1. Valida que o carrinho não está vazio.
        2. Verifica estoque disponível para todos os itens.
        3. Calcula o valor final com desconto.
        4. Processa a cobrança no gateway de pagamento.
        5. Baixa o estoque apenas se o pagamento for aprovado.
        """
        if not self.items:
            raise InvalidOrderError("Cannot checkout an empty cart")

        # 1. Verificação prévia de estoque para todos os itens
        for product_id, data in self.items.items():
            available_stock = self.inventory.get_stock(product_id)
            if available_stock < data["qty"]:
                raise InventoryShortageError(f"Not enough stock for {product_id}")

        # 2. Cálculo do preço final
        final_amount = self.apply_discount()

        # 3. Processamento do pagamento
        try:
            success = self.payment.charge(final_amount, "USD")
            if not success:
                raise PaymentFailedError("Transaction declined by gateway")
        except Exception as e:
            # Captura falhas de rede ou exceções do gateway sem vazar detalhes crus
            raise PaymentFailedError(f"Payment gateway error: {str(e)}")

        # 4. Baixa de estoque (somente após aprovação do pagamento)
        for product_id, data in self.items.items():
            self.inventory.decrement_stock(product_id, data["qty"])

        self.is_paid = True
        self.status = "COMPLETED"

        return {"status": "success", "charged_amount": final_amount}
