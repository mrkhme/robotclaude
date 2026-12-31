*** Settings ***
Resource    ../../resources/shop/orders.resource

*** Test Cases ***
Normalize Order
    ${number}=    Place Order    ord-101
    Should Be Equal    ${number}    ORD-101

Check Existing Order
    Check Order Number    ORD-303
