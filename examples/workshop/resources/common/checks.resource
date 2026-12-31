*** Keywords ***
Check Order Number
    [Arguments]    ${number}
    Should Start With    ${number}    ORD-

Check Invoice Total
    [Arguments]    ${total}
    Should Be True    ${total} > 0
