*** Settings ***
Resource    ../resources/finance/invoices.resource
Resource    ../resources/shop/orders.resource

*** Test Cases ***
Invoice After Purchase
    Place Order    ord-202
    Send Invoice    42

Invoice Without Purchase
    Send Invoice    17
