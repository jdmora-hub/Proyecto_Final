<?php

use App\Presentation\Repositories\SeguimientoViajeRepository;

return function ($app) {
    $repo = new SeguimientoViajeRepository();

    $app->get('/seguimientos-viajes', [$repo, 'listar']);
    $app->get('/seguimientos-viajes/{id}', [$repo, 'obtener']);
    $app->get('/seguimientos-viajes/viaje/{programacion_viaje_id}', [$repo, 'buscarViaje']);
    $app->get('/seguimientos-viajes/estado/{estado}', [$repo, 'buscarEstado']);
    $app->post('/seguimientos-viajes', [$repo, 'crear']);
    $app->put('/seguimientos-viajes/{id}', [$repo, 'actualizar']);
    $app->delete('/seguimientos-viajes/{id}', [$repo, 'eliminar']);
};