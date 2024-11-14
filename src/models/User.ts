import { api } from "@hboictcloud/api";

type UserQuery = {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    password: string;
};

try {
    const result: UserQuery[] = await api.queryDatabase(
        "SELECT user_id, first_name, last_name, email, password FROM user"
    ) as UserQuery[];

    console.log(result);
}
catch (reason) {
    console.log(reason);
}

// TODO: Zie ./docs/technical/classdiagram.md voor de invulling van dit bestand!
