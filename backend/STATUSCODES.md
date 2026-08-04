STATUS CODES USED IN OUR PROJECT

200 : OK : SUCCESS
201 : CREATED : New resource is created

400 : BAD REQUEST : The request data is invalid
401 : Unauthorized : The server does'nt know who you are (No JWT Token or Invalid Token)
403 : Forbidden : Server knows who you are but you don't have access to it (Used for Admin or Role Mangement)
404 : Not Found : The specific resource does'nt exist
409 : Conflict : Used when duplicate email registers or admin tries to delete the room when the room has active booking

500 : Internal Server Error : It catches unexpected events occured by DB Connection Failure and unhandled expections 

4XX : Clients Fault(Bad request)
5XX : Servers Fault(Unhandled crash)